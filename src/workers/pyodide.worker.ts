/**
 * Pyodide Web Worker for PyNotes.
 *
 * Runs an isolated Python interpreter in a Web Worker so student code
 * (including infinite loops executed via a separate termination channel)
 * never blocks the UI thread.
 *
 * Message protocol (main thread -> worker):
 *   { type: 'INIT', packages?: string[] }   (re)initialise Pyodide + virtual FS
 *   { type: 'RUN', code: string }            execute Python source
 *   { type: 'TERMINATE' }                    kill current interpreter state
 *
 * Worker -> main thread:
 *   { type: 'READY' }                        Pyodide initialised
 *   { type: 'INIT_ERROR', error: string }
 *   { type: 'STDOUT', text: string }         streamed print output
 *   { type: 'STDERR', text: string }         errors / tracebacks
 *   { type: 'RESULT', value: any }           last expression value (repr)
 *   { type: 'DONE' }                         execution finished
 *   { type: 'TERMINATED' }                   worker reset after terminate
 */

import { loadPyodide } from 'pyodide';

// Files pre-loaded into the in-memory virtual filesystem for
// Class 12 File Handling (txt / csv / pickle) in the browser.
const VIRTUAL_FILES: Record<string, string> = {
  'story.txt': `Once upon a time, there was a small village nestled between green hills.
The village had a school where students learned Python every day.
They read files, wrote files, and learned to handle data with care.
The end.
`,
  'students.csv': `roll_no,name,class,marks
1,Aman Sharma,12,85
2,Priya Verma,12,92
3,Rohan Mehta,11,78
4,Sneha Reddy,12,88
5,Karan Singh,11,74
`,
  'data.dat': `Alpha,100
Beta,200
Gamma,300
`,
};

let pyodide: Awaited<ReturnType<typeof loadPyodide>> | null = null;
let initialized = false;

/** Mount all virtual files into Pyodide's MEMFS. */
async function mountVirtualFiles(py: Awaited<ReturnType<typeof loadPyodide>>) {
  for (const [filename, content] of Object.entries(VIRTUAL_FILES)) {
    await py.FS.writeFile(filename, new TextEncoder().encode(content));
  }
}

/** Fully initialise Pyodide with stdlib packages needed for the curriculum. */
async function initPyodide() {
  pyodide = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.0/full/',
  });

  await mountVirtualFiles(pyodide);
  initialized = true;

  // Expose the virtual file listing so the playground can show available files.
  pyodide.runPython(`
import os, json
__pynotes_files__ = json.dumps(os.listdir('/'))
`);

  self.postMessage({ type: 'READY', files: Object.keys(VIRTUAL_FILES) });
}

async function runCode(code: string) {
  if (!pyodide || !initialized) {
    self.postMessage({
      type: 'STDERR',
      text: 'Python engine is not initialised. Please wait and try again.\n',
    });
    self.postMessage({ type: 'DONE' });
    return;
  }

  try {
    // Capture stdout/stderr via sys object replacement so we can stream prints.
    pyodide.runPython(`
import sys, io
from js import __pynotes_stdout__, __pynotes_stderr__

class _Capture(io.TextIOBase):
    def __init__(self, sink):
        self.sink = sink
    def write(self, s):
        if s:
            self.sink(s)
        return len(s)

sys.stdout = _Capture(__pynotes_stdout__)
sys.stderr = _Capture(__pynotes_stderr__)
`);

    self.postMessage({ type: 'STDOUT', text: '' });
    self.postMessage({ type: 'STDERR', text: '' });
    (self as any).__pynotes_stdout__ = (text: string) => {
      self.postMessage({ type: 'STDOUT', text });
    };
    (self as any).__pynotes_stderr__ = (text: string) => {
      self.postMessage({ type: 'STDERR', text });
    };

    // Execute the user code.
    pyodide.runPython(code);

    // After execution, try to evaluate the last expression if it looks like one
    // (only when there are no statements producing side effects we care to print).
    // Keep it simple: we already captured prints. Provide a repr of the last
    // expression only when the code is a single expression.
    const trimmed = code.trim();
    if (trimmed && !trimmed.includes('\n') && !trimmed.endsWith(':')) {
      try {
        const value = pyodide.runPython(`repr(${trimmed})`);
        if (value) {
          self.postMessage({ type: 'RESULT', value });
        }
      } catch {
        // Not an expression — ignore, prints (if any) were already streamed.
      }
    }

    self.postMessage({ type: 'DONE' });
  } catch (err: any) {
    const message = err?.message ?? String(err ?? 'Unknown Python error');
    self.postMessage({ type: 'STDERR', text: message + '\n' });
    self.postMessage({ type: 'DONE' });
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { type } = event.data ?? {};

  switch (type) {
    case 'INIT': {
      try {
        await initPyodide();
      } catch (err: any) {
        self.postMessage({
          type: 'INIT_ERROR',
          error: err?.message ?? String(err ?? 'Pyodide failed to load'),
        });
      }
      break;
    }

    case 'RUN': {
      const { code } = event.data ?? {};
      if (typeof code === 'string') {
        await runCode(code);
      }
      break;
    }

    case 'TERMINATE': {
      // Drop the current interpreter so any blocking code is abandoned.
      pyodide = null;
      initialized = false;
      // Remove exposed callbacks to avoid stale references.
      try {
        delete (self as any).__pynotes_stdout__;
        delete (self as any).__pynotes_stderr__;
      } catch {
        /* ignore */
      }
      self.postMessage({ type: 'TERMINATED' });
      break;
    }

    default:
      // Unknown message — ignore safely.
      break;
  }
};
