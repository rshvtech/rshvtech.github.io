/**
 * Pyodide Web Worker for PyNotes.
 *
 * Runs an isolated Python interpreter in a Web Worker. The main thread can
 * terminate the worker at any time (even during an infinite loop) and a fresh
 * interpreter is created on the next run.
 *
 * Protocol (main -> worker):
 *   { type: 'INIT' }
 *   { type: 'RUN', code: string, stdin?: string }
 *
 * Worker -> main:
 *   { type: 'READY', files: string[] }
 *   { type: 'INIT_ERROR', error: string }
 *   { type: 'STDOUT', text: string }
 *   { type: 'STDERR', text: string }
 *   { type: 'DONE' }
 */

// Virtual files pre-loaded into the in-memory filesystem for File Handling.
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
  'data.txt': `Alpha,100
Beta,200
Gamma,300
`,
};

let pyodide: any = null;
let initialized = false;

async function initPyodide() {
  // Load Pyodide at runtime from the offline assets in /public/pyodide.
  // A runtime URL import keeps the huge WASM/JS runtime out of the worker bundle.
  const pyodideUrl = `${self.location.origin}/pyodide/pyodide.mjs`;
  const { loadPyodide } = await import(/* @vite-ignore */ pyodideUrl);

  pyodide = await loadPyodide({
    indexURL: `${self.location.origin}/pyodide/`,
  });

  for (const [filename, content] of Object.entries(VIRTUAL_FILES)) {
    pyodide.FS.writeFile(filename, new TextEncoder().encode(content));
  }

  // sqlite3 is an unvendored stdlib module in Pyodide; load the local package
  // bundle from /public/pyodide so Python–SQL connectivity demos work offline.
  await pyodide.loadPackage('sqlite3');

  // Redirect Python stdout / stderr to the main thread.
  pyodide.setStdout({
    batched: (text: string) => {
      self.postMessage({ type: 'STDOUT', text: text + '\n' });
    },
  });
  pyodide.setStderr({
    batched: (text: string) => {
      self.postMessage({ type: 'STDERR', text: text + '\n' });
    },
  });

  initialized = true;
  self.postMessage({ type: 'READY', files: Object.keys(VIRTUAL_FILES) });
}

async function runCode(code: string, stdin: string) {
  if (!pyodide || !initialized) {
    self.postMessage({
      type: 'INIT_ERROR',
      error: 'Python engine is not initialised yet.',
    });
    return;
  }

  try {
    // Provide canned answers for input() so textbook programs run in-browser.
    const lines = stdin.split('\n');
    pyodide.globals.set('__pynotes_inputs__', pyodide.toPy(lines));
    await pyodide.runPythonAsync(`
import builtins
__pynotes_iter__ = iter(__pynotes_inputs__)

def __pynotes_input__(prompt=''):
    try:
        value = next(__pynotes_iter__)
    except StopIteration:
        raise EOFError("No input left — add values in the Input box above.")
    print(prompt + value)
    return value

builtins.input = __pynotes_input__
`);

    // Execute each run in a fresh namespace, like a brand-new script.
    const namespace = pyodide.toPy({});
    try {
      await pyodide.runPythonAsync(code, { globals: namespace });
    } finally {
      namespace.destroy?.();
    }

    self.postMessage({ type: 'DONE' });
  } catch (err: any) {
    const raw = err?.message ?? String(err ?? 'Unknown Python error');
    // Trim JS stack noise; keep the Python traceback readable.
    const message = raw.split('\n    at ')[0];
    self.postMessage({ type: 'STDERR', text: message + '\n' });
    self.postMessage({ type: 'DONE' });
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { type } = event.data ?? {};

  switch (type) {
    case 'INIT': {
      if (initialized) {
        self.postMessage({ type: 'READY', files: Object.keys(VIRTUAL_FILES) });
        break;
      }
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
      const { code, stdin } = event.data ?? {};
      if (typeof code === 'string') {
        await runCode(code, typeof stdin === 'string' ? stdin : '');
      }
      break;
    }

    default:
      break;
  }
};
