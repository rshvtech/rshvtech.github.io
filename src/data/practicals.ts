export interface Practical {
  id: string;
  class: 11 | 12;
  unit: string;
  title: string;
  language: 'python' | 'sql';
  concept: string;
  aim: string;
  code: string;
  stdin?: string;
  output: string;
  explanation: string;
  viva: { q: string; a: string }[];
}

export const practicals: Practical[] = [
  /* ============================================================
     CLASS 11 - PYTHON PRACTICALS
     ============================================================ */
  {
    id: 'p11-greeting',
    class: 11,
    unit: 'Python Fundamentals',
    title: 'Personalised Greeting Card',
    language: 'python',
    concept: 'input(), variables, f-strings',
    aim: 'Read a name and class from the user and print a neatly formatted greeting card.',
    code: `name = input("Enter your name: ")
cls = input("Enter your class: ")

print()
print("=" * 30)
print("     WELCOME TO PYNOTES")
print("=" * 30)
print(f"Hello, {name}!")
print(f"You are studying in Class {cls}.")
print("Keep learning, keep coding!")
print("=" * 30)`,
    stdin: 'Aarav\n11',
    output: `Enter your name: Aarav
Enter your class: 11

==============================
     WELCOME TO PYNOTES
==============================
Hello, Aarav!
You are studying in Class 11.
Keep learning, keep coding!
==============================`,
    explanation:
      'input() always returns a string, so both values can be stored directly. An f-string (f"...") inserts variable values inside {} while print() adds a newline after each call.',
    viva: [
      {
        q: 'Why does input() return a string even if we type digits?',
        a: 'input() reads raw text from the keyboard; convert it with int() or float() before arithmetic.',
      },
      {
        q: 'What does "=" * 30 produce?',
        a: 'String repetition: the "=" character repeated 30 times.',
      },
    ],
  },
  {
    id: 'p11-calculator',
    class: 11,
    unit: 'Data Handling',
    title: 'Mini Calculator using Arithmetic Operators',
    language: 'python',
    concept: 'Operators, //, %, **',
    aim: 'Demonstrate all arithmetic operators on two numbers and print a formatted result table.',
    code: `a = 18
b = 5

print("a =", a, " b =", b)
print("Addition       :", a + b)
print("Subtraction    :", a - b)
print("Multiplication :", a * b)
print("Division       :", a / b)
print("Floor division :", a // b)
print("Remainder      :", a % b)
print("Power          :", a ** b)`,
    output: `a = 18  b = 5
Addition       : 23
Subtraction    : 13
Multiplication : 90
Division       : 3.6
Floor division : 3
Remainder      : 3
Power          : 1889568`,
    explanation:
      'True division (/) always returns a float. Floor division (//) discards the fractional part, % returns the remainder, and ** raises a number to a power.',
    viva: [
      {
        q: 'What is the difference between / and // in Python?',
        a: '/ gives the exact quotient as a float (7 / 2 = 3.5); // gives the floor quotient (7 // 2 = 3).',
      },
      {
        q: 'For negative numbers, what is -7 // 2?',
        a: '-4, because floor division rounds towards negative infinity.',
      },
    ],
  },
  {
    id: 'p11-marks-report',
    class: 11,
    unit: 'Data Handling',
    title: 'Marks & Percentage Report',
    language: 'python',
    concept: 'Type conversion, f-strings, formatting',
    aim: 'Calculate total marks, percentage and average from five subject marks.',
    code: `marks = [88, 92, 79, 95, 84]
subjects = ["English", "Maths", "Physics", "CS", "Chemistry"]

total = sum(marks)
percentage = total / len(marks) * 100 / 100
average = total / len(marks)

for subject, mark in zip(subjects, marks):
    print(f"{subject:<12} {mark:>4}")

print("-" * 20)
print(f"Total      : {total}/500")
print(f"Percentage : {percentage:.2f}%")
print(f"Average    : {average:.2f}")
print(f"Result     : {'PASS' if percentage >= 33 else 'FAIL'}")`,
    output: `English        88
Maths          92
Physics        79
CS             95
Chemistry      84
--------------------
Total      : 438/500
Percentage : 87.60%
Average    : 87.60
Result     : PASS`,
    explanation:
      'len(marks) gives 5, so percentage = total / 500 * 100. Format specifiers like :.2f round to two decimals and :<12 left-align text in a 12-character column.',
    viva: [
      {
        q: 'What does sum(marks) return?',
        a: 'The sum of all elements in the list: 438.',
      },
      {
        q: 'Why is len() used instead of hard-coding 5?',
        a: 'It keeps the program correct even if the number of subjects changes.',
      },
    ],
  },
  {
    id: 'p11-largest',
    class: 11,
    unit: 'Flow of Control',
    title: 'Largest of Three Numbers',
    language: 'python',
    concept: 'if-elif-else, comparison operators',
    aim: 'Find the greatest of three numbers using decision-making statements.',
    code: `a, b, c = 45, 82, 67

if a >= b and a >= c:
    largest = a
elif b >= a and b >= c:
    largest = b
else:
    largest = c

print(f"Numbers: {a}, {b}, {c}")
print("Largest number is:", largest)

# Check if the largest is even or odd
if largest % 2 == 0:
    print(largest, "is even")
else:
    print(largest, "is odd")`,
    output: `Numbers: 45, 82, 67
Largest number is: 82
82 is even`,
    explanation:
      'The condition a >= b and a >= c uses the logical and operator. If it is False, the elif condition is checked; otherwise the else block runs. Conditions are evaluated top to bottom.',
    viva: [
      {
        q: 'Can we write this program using nested if?',
        a: 'Yes - an if inside another if is called a nested if, but if-elif is cleaner and easier to read.',
      },
      {
        q: 'What does the % operator check here?',
        a: 'largest % 2 == 0 checks whether the number is divisible by 2, i.e., even.',
      },
    ],
  },
  {
    id: 'p11-grade',
    class: 11,
    unit: 'Flow of Control',
    title: 'Grade Calculator for a Class',
    language: 'python',
    concept: 'for loop, if-elif ladder',
    aim: 'Print the grade and a remark for each student mark using a for loop and an if-elif ladder.',
    code: `students = [("Aman", 85), ("Priya", 92), ("Rohan", 78), ("Sneha", 88), ("Karan", 74)]

for name, marks in students:
    if marks >= 90:
        grade, remark = "A+", "Outstanding"
    elif marks >= 80:
        grade, remark = "A", "Excellent"
    elif marks >= 70:
        grade, remark = "B", "Very good"
    elif marks >= 60:
        grade, remark = "C", "Good"
    else:
        grade, remark = "D", "Needs practice"
    print(f"{name:<8} {marks:>3}  ->  {grade:<3} ({remark})")`,
    output: `Aman      85  ->  A   (Excellent)
Priya     92  ->  A+  (Outstanding)
Rohan     78  ->  B   (Very good)
Sneha     88  ->  A   (Excellent)
Karan     74  ->  B   (Very good)`,
    explanation:
      'Each tuple in students is unpacked into name and marks. The first matching condition runs and the rest of the ladder is skipped - order matters (check >= 90 before >= 80).',
    viva: [
      {
        q: 'Why must the highest range be tested first in an if-elif ladder?',
        a: 'Once a condition is True, later conditions are skipped; testing >= 70 first would wrongly classify 92 as B.',
      },
      {
        q: 'What does f"{name:<8}" mean?',
        a: 'It formats name left-aligned in a width of 8 characters.',
      },
    ],
  },
  {
    id: 'p11-table',
    class: 11,
    unit: 'Flow of Control',
    title: 'Multiplication Table Generator',
    language: 'python',
    concept: 'for loop, range(), input()',
    aim: 'Print the multiplication table of a number entered by the user.',
    code: `num = int(input("Enter a number: "))

print(f"Multiplication table of {num}")
for i in range(1, 11):
    print(f"{num} x {i:2} = {num * i}")`,
    stdin: '7',
    output: `Enter a number: 7
Multiplication table of 7
7 x  1 = 7
7 x  2 = 14
7 x  3 = 21
7 x  4 = 28
7 x  5 = 35
7 x  6 = 42
7 x  7 = 49
7 x  8 = 56
7 x  9 = 63
7 x 10 = 70`,
    explanation:
      'range(1, 11) produces integers from 1 up to 10 (the stop value is excluded). input() returns a string, so int() converts it before multiplication.',
    viva: [
      {
        q: 'What does range(1, 11) generate?',
        a: 'Numbers 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 - the upper limit is excluded.',
      },
      {
        q: 'What happens if we forget int() around input()?',
        a: 'num remains a string; num * i would repeat the string i times instead of multiplying numbers.',
      },
    ],
  },
  {
    id: 'p11-sum-natural',
    class: 11,
    unit: 'Flow of Control',
    title: 'Sum of First N Natural Numbers',
    language: 'python',
    concept: 'while loop, accumulator',
    aim: 'Find the sum of the first N natural numbers using a while loop and verify with the formula.',
    code: `n = 10
total = 0
i = 1

while i <= n:
    total += i
    i += 1

print("N =", n)
print("Sum using loop    :", total)
print("Sum using formula :", n * (n + 1) // 2)
print("Even numbers up to N:", list(range(2, n + 1, 2)))`,
    output: `N = 10
Sum using loop    : 55
Sum using formula : 55
Even numbers up to N: [2, 4, 6, 8, 10]`,
    explanation:
      'The while loop repeats as long as the condition i <= n is True. total accumulates each value of i, and i += 1 moves the loop towards termination.',
    viva: [
      {
        q: 'What is an accumulator?',
        a: 'A variable (here total) that builds up a result over loop iterations, usually starting at 0.',
      },
      {
        q: 'What happens if i += 1 is removed?',
        a: 'The condition stays True forever - an infinite loop.',
      },
    ],
  },
  {
    id: 'p11-prime',
    class: 11,
    unit: 'Flow of Control',
    title: 'Prime Number Checker & Prime List',
    language: 'python',
    concept: 'for-else, break, flags',
    aim: 'Check whether a number is prime and print all prime numbers from 2 to 50.',
    code: `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True

num = 29
if is_prime(num):
    print(num, "is a prime number")
else:
    print(num, "is not a prime number")

primes = [x for x in range(2, 51) if is_prime(x)]
print("Primes up to 50:", primes)`,
    output: `29 is a prime number
Primes up to 50: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]`,
    explanation:
      'A number is prime if it has no divisor between 2 and its square root. Checking only up to √n keeps the loop fast; the list comprehension builds the list of primes compactly.',
    viva: [
      {
        q: 'Why do we check divisors only up to the square root of n?',
        a: 'If n has a factor greater than √n, it must also have a paired factor smaller than √n.',
      },
      {
        q: 'Is 1 a prime number?',
        a: 'No - by definition a prime has exactly two distinct factors, 1 and itself.',
      },
    ],
  },
  {
    id: 'p11-fibonacci',
    class: 11,
    unit: 'Flow of Control',
    title: 'Fibonacci Series Generator',
    language: 'python',
    concept: 'for loop, multiple assignment',
    aim: 'Generate the first 10 terms of the Fibonacci series.',
    code: `n = 10
a, b = 0, 1
series = []

for _ in range(n):
    series.append(a)
    a, b = b, a + b

print("First", n, "Fibonacci terms:")
print(series)
print("Sum of the series:", sum(series))`,
    output: `First 10 Fibonacci terms:
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
Sum of the series: 88`,
    explanation:
      'Each term is the sum of the previous two. Tuple assignment a, b = b, a + b computes the right-hand side first, then assigns both values simultaneously.',
    viva: [
      {
        q: 'Why is a, b = b, a + b safe without a temporary variable?',
        a: 'Python evaluates the entire right-hand side before assigning, so no value is overwritten prematurely.',
      },
      {
        q: 'What is the 11th term here?',
        a: '34 + 21 = 55.',
      },
    ],
  },
  {
    id: 'p11-reverse',
    class: 11,
    unit: 'Flow of Control',
    title: 'Reverse a Number & Check Palindrome',
    language: 'python',
    concept: 'while loop, // and %, palindrome logic',
    aim: 'Reverse the digits of a number and determine whether it is a palindrome.',
    code: `num = 12321
temp = num
reversed_num = 0

while temp > 0:
    digit = temp % 10
    reversed_num = reversed_num * 10 + digit
    temp //= 10

print("Original number :", num)
print("Reversed number :", reversed_num)
if num == reversed_num:
    print("The number is a palindrome")
else:
    print("The number is not a palindrome")`,
    output: `Original number : 12321
Reversed number : 12321
The number is a palindrome`,
    explanation:
      'temp % 10 extracts the last digit, reversed_num * 10 + digit appends it to the reversed number, and temp //= 10 removes the last digit.',
    viva: [
      {
        q: 'What happens when num is a negative number?',
        a: 'The loop with temp > 0 does not execute, so the reversed value remains 0; handle negatives separately with abs().',
      },
      {
        q: 'What is the time complexity of this reverse operation?',
        a: 'O(number of digits), since one digit is processed per iteration.',
      },
    ],
  },
  {
    id: 'p11-pattern',
    class: 11,
    unit: 'Flow of Control',
    title: 'Star Pyramid Pattern',
    language: 'python',
    concept: 'nested loops, string repetition',
    aim: 'Print a centred pyramid of stars for 5 rows using nested loops.',
    code: `rows = 5

for i in range(1, rows + 1):
    spaces = " " * (rows - i)
    stars = "*" * (2 * i - 1)
    print(spaces + stars)

print()

# Inverted number pattern
for i in range(1, 6):
    print(" ".join(str(j) for j in range(1, i + 1)))`,
    output: `    *
   ***
  *****
 *******
*********

1
1 2
1 2 3
1 2 3 4
1 2 3 4 5`,
    explanation:
      'For row i, the number of leading spaces is rows - i and the number of stars is 2i - 1. Nested loops and string repetition build the pattern cleanly.',
    viva: [
      {
        q: 'How many stars appear in row 5 of the pyramid?',
        a: '2 × 5 − 1 = 9 stars.',
      },
      {
        q: 'Why is " ".join(...) used instead of print(..., end=" ")?',
        a: 'join() inserts spaces neatly between converted string values without a trailing space.',
      },
    ],
  },
  {
    id: 'p11-string-toolkit',
    class: 11,
    unit: 'Strings',
    title: 'String Toolkit: Slicing, Case & Palindrome',
    language: 'python',
    concept: 'string methods, slicing, reverse',
    aim: 'Apply common string operations - slicing, case conversion, reversal and palindrome check.',
    code: `text = "Python Programming"

print("Original  :", text)
print("Upper     :", text.upper())
print("Lower     :", text.lower())
print("Title     :", text.title())
print("Length    :", len(text))
print("First 6   :", text[:6])
print("Last 5    :", text[-5:])
print("Reversed  :", text[::-1])
print("Words     :", text.split())
print("Swapped   :", text.swapcase())
print("Replaced  :", text.replace("Python", "CBSE"))

word = "Madam"
clean = word.lower()
if clean == clean[::-1]:
    print(word, "is a palindrome")
else:
    print(word, "is not a palindrome")`,
    output: `Original  : Python Programming
Upper     : PYTHON PROGRAMMING
Lower     : python programming
Title     : Python Programming
Length    : 18
First 6   : Python
Last 5    : mming
Reversed  : gnimmargorP nohtyP
Words     : ['Python', 'Programming']
Swapped   : pYTHON pROGRAMMING
Replaced  : CBSE Programming
Madam is a palindrome`,
    explanation:
      'Strings are immutable, so every method returns a new string. Slicing uses [start:stop:step]; [::-1] reverses the string; negative indices count from the end.',
    viva: [
      {
        q: 'Why does text.upper() not change text itself?',
        a: 'Strings are immutable; upper() returns a new string that you must store if you need it.',
      },
      {
        q: 'What does text[-1] return for "Python"?',
        a: '"n" - the last character.',
      },
    ],
  },
  {
    id: 'p11-sentence-analysis',
    class: 11,
    unit: 'Strings',
    title: 'Analyse a Sentence: Vowels, Consonants & Digits',
    language: 'python',
    concept: 'looping through strings, isalpha(), isdigit()',
    aim: 'Count vowels, consonants, digits and spaces in a given sentence.',
    code: `sentence = "Python 3 is fun to learn!"
vowels = consonants = digits = spaces = 0

for ch in sentence:
    if ch.isalpha():
        if ch.lower() in "aeiou":
            vowels += 1
        else:
            consonants += 1
    elif ch.isdigit():
        digits += 1
    elif ch.isspace():
        spaces += 1

print("Sentence   :", sentence)
print("Vowels     :", vowels)
print("Consonants :", consonants)
print("Digits     :", digits)
print("Spaces     :", spaces)
print("Uppercase  :", sentence.upper())`,
    output: `Sentence   : Python 3 is fun to learn!
Vowels     : 6
Consonants : 12
Digits     : 1
Spaces     : 5
Uppercase  : PYTHON 3 IS FUN TO LEARN!`,
    explanation:
      'Iterating over a string yields one character at a time. isalpha() detects letters, isdigit() detects digits and isspace() detects whitespace; the vowel check converts each letter to lowercase.',
    viva: [
      {
        q: 'What does ch.lower() return for a digit or symbol?',
        a: 'The same character unchanged - non-letters are not affected by case conversion.',
      },
      {
        q: 'How would you count only lowercase vowels?',
        a: 'Check ch in "aeiou" without calling lower() - uppercase vowels would then be treated as consonants.',
      },
    ],
  },
  {
    id: 'p11-list-analytics',
    class: 11,
    unit: 'Lists',
    title: 'List Analytics: Second Largest & Remove Duplicates',
    language: 'python',
    concept: 'list methods, sort(), set()',
    aim: 'Find the second largest unique value and remove duplicates from a list.',
    code: `nums = [45, 12, 89, 45, 7, 89, 23]

print("Original list :", nums)
print("Length        :", len(nums))

# Second largest using sorted unique values
unique_sorted = sorted(set(nums))
second_largest = unique_sorted[-2]
print("Unique sorted :", unique_sorted)
print("Second largest:", second_largest)

# Remove duplicates while preserving order
cleaned = []
for x in nums:
    if x not in cleaned:
        cleaned.append(x)
print("Without dupes :", cleaned)

# List operations
nums_copy = nums.copy()
nums_copy.append(100)
nums_copy.remove(45)
print("After changes :", nums_copy)
print("Sliced [1:4]  :", nums[1:4])
print("Maximum       :", max(nums), " Minimum:", min(nums))`,
    output: `Original list : [45, 12, 89, 45, 7, 89, 23]
Length        : 7
Unique sorted : [7, 12, 23, 45, 89]
Second largest: 45
Without dupes : [45, 12, 89, 7, 23]
After changes : [12, 89, 45, 7, 89, 23, 100]
Sliced [1:4]  : [12, 89, 45]
Maximum       : 89  Minimum: 7`,
    explanation:
      'set(nums) removes duplicates, sorted() returns a new ascending list, and [-2] accesses the second largest. remove(45) deletes only the first occurrence.',
    viva: [
      {
        q: 'Why is sorted(set(nums))[-2] the second largest?',
        a: 'Duplicates are removed by set(), sorting puts values in ascending order, and the second-last element is the second largest.',
      },
      {
        q: 'Does copy() create a deep copy?',
        a: 'It creates a shallow copy - inner nested lists would still be shared if the list were nested.',
      },
    ],
  },
  {
    id: 'p11-list-marks',
    class: 11,
    unit: 'Lists',
    title: 'Student Marks Report using Lists',
    language: 'python',
    concept: 'parallel lists, loop, aggregation',
    aim: 'Store student names and marks in lists and print a report with topper and above-average students.',
    code: `names = ["Aman", "Priya", "Rohan", "Sneha", "Karan"]
marks = [85, 92, 78, 88, 74]

average = sum(marks) / len(marks)
topper_index = marks.index(max(marks))

print(f"Average marks : {average:.1f}")
print(f"Topper        : {names[topper_index]} ({max(marks)})")
print("Above average :", [n for n, m in zip(names, marks) if m > average])

print()
print(f"{'Name':<8}{'Marks':>6}")
print("-" * 14)
for name, mark in zip(names, marks):
    print(f"{name:<8}{mark:>6}")`,
    output: `Average marks : 83.4
Topper        : Priya (92)
Above average : ['Aman', 'Priya', 'Sneha']

Name     Marks
--------------
Aman        85
Priya       92
Rohan       78
Sneha       88
Karan       74`,
    explanation:
      'names and marks are parallel lists - names[i] corresponds to marks[i]. max() and index() locate the topper, while zip() pairs each name with its mark.',
    viva: [
      {
        q: 'What happens if names and marks have different lengths?',
        a: 'zip() stops at the shorter list, silently leaving extra items unmatched - always keep parallel lists in sync.',
      },
      {
        q: 'How else can this be stored more cleanly?',
        a: 'As a list of tuples or dictionaries: [("Aman", 85), ...] or [{"name": "Aman", "marks": 85}, ...].',
      },
    ],
  },
  {
    id: 'p11-tuple-ops',
    class: 11,
    unit: 'Tuples',
    title: 'Tuple Operations & Student Record',
    language: 'python',
    concept: 'immutability, unpacking, count(), index()',
    aim: 'Create and manipulate tuples: packing, unpacking, slicing, counting and membership.',
    code: `student = ("Aman Sharma", 12, "A", 88.5)
name, cls, section, marks = student

print("Packed tuple   :", student)
print("Unpacked       :", name, cls, section, marks)
print("First element  :", student[0])
print("Slice [1:3]    :", student[1:3])
print("Length         :", len(student))

days = ("Mon", "Tue", "Wed", "Tue", "Thu", "Tue")
print("Count of Tue   :", days.count("Tue"))
print("Index of Thu   :", days.index("Thu"))
print("Sorted list    :", sorted(days))
print("Concatenated   :", (1, 2) + (3, 4))
print("Repeated       :", ("Hi",) * 3)`,
    output: `Packed tuple   : ('Aman Sharma', 12, 'A', 88.5)
Unpacked       : Aman Sharma 12 A 88.5
First element  : Aman Sharma
Slice [1:3]    : (12, 'A')
Length         : 4
Count of Tue   : 3
Index of Thu   : 4
Sorted list    : ['Mon', 'Thu', 'Tue', 'Tue', 'Tue', 'Wed']
Concatenated   : (1, 2, 3, 4)
Repeated       : ('Hi', 'Hi', 'Hi')`,
    explanation:
      'A tuple is an ordered, immutable sequence. Tuple unpacking assigns each element to a variable. Methods like count() and index() read the tuple without modifying it.',
    viva: [
      {
        q: 'Why does t[0] = "X" raise TypeError for a tuple?',
        a: 'Tuples are immutable, so individual items cannot be reassigned after creation.',
      },
      {
        q: 'What is the difference between sorted(days) and days.sort()?',
        a: 'sorted() works on any iterable and returns a new list; tuples have no sort() method.',
      },
    ],
  },
  {
    id: 'p11-char-frequency',
    class: 11,
    unit: 'Dictionaries',
    title: 'Character Frequency Counter',
    language: 'python',
    concept: 'dictionary, get(), sorting by key',
    aim: 'Count how many times each character appears in a string using a dictionary.',
    code: `text = "python programming"
freq = {}

for ch in text:
    if ch != " ":
        freq[ch] = freq.get(ch, 0) + 1

print("Text:", text)
print("Unique characters:", len(freq))
print("Frequencies:")
for ch in sorted(freq):
    print(f"  {ch!r}: {freq[ch]}")

most_common = max(freq, key=freq.get)
print(f"Most frequent: {most_common!r} ({freq[most_common]} times)")`,
    output: `Text: python programming
Unique characters: 11
Frequencies:
  'a': 1
  'g': 2
  'h': 1
  'i': 1
  'm': 2
  'n': 2
  'o': 2
  'p': 2
  'r': 2
  't': 1
  'y': 1
Most frequent: 'p' (2 times)`,
    explanation:
      'freq.get(ch, 0) returns 0 for a new character or its current count otherwise. Dictionary keys are unique, so each character maps to exactly one count. max(freq, key=freq.get) finds the key with the largest value.',
    viva: [
      {
        q: 'Why is a dictionary called a mapping type?',
        a: 'It maps unique keys to values and offers fast O(1) average-time lookup by key.',
      },
      {
        q: 'Does max(freq, key=freq.get) return the character or its count?',
        a: 'It returns the character (the key) whose associated count is largest.',
      },
    ],
  },
  {
    id: 'p11-directory',
    class: 11,
    unit: 'Dictionaries',
    title: 'Class Directory using Nested Dictionary',
    language: 'python',
    concept: 'nested dictionaries, items(), update',
    aim: 'Store student records in a nested dictionary and perform lookup, update and report operations.',
    code: `students = {
    "101": {"name": "Aman", "class": 12, "marks": 85},
    "102": {"name": "Priya", "class": 12, "marks": 92},
    "103": {"name": "Rohan", "class": 11, "marks": 78},
}

for roll, info in students.items():
    print(f"{roll} -> {info['name']} (Class {info['class']}, {info['marks']} marks)")

print()
print("Students in class 12:", [v["name"] for v in students.values() if v["class"] == 12])

# Update marks of roll 103
students["103"]["marks"] = 82
students["104"] = {"name": "Sneha", "class": 12, "marks": 88}
print("After update:", students["103"])
print("Total records:", len(students))
print("Keys:", list(students.keys()))
print("Topper:", max(students.values(), key=lambda s: s["marks"])["name"])`,
    output: `101 -> Aman (Class 12, 85 marks)
102 -> Priya (Class 12, 92 marks)
103 -> Rohan (Class 11, 78 marks)

Students in class 12: ['Aman', 'Priya']
After update: {'name': 'Rohan', 'class': 11, 'marks': 82}
Total records: 4
Keys: ['101', '102', '103', '104']
Topper: Priya`,
    explanation:
      'A dictionary can hold other dictionaries as values. students["103"]["marks"] = 82 modifies the inner dictionary; adding a new key inserts a new record.',
    viva: [
      {
        q: 'What is the difference between keys(), values() and items()?',
        a: 'keys() yields keys, values() yields values, and items() yields (key, value) pairs for iteration.',
      },
      {
        q: 'Are dictionary keys ordered in modern Python?',
        a: 'Yes - from Python 3.7 onward, dictionaries preserve insertion order.',
      },
    ],
  },
  {
    id: 'p11-number-guessing',
    class: 11,
    unit: 'Flow of Control',
    title: 'Password Strength Checker',
    language: 'python',
    concept: 'string methods, if-elif, flags',
    aim: 'Check whether a password satisfies basic strength rules and report missing criteria.',
    code: `password = "Py@12note"

has_upper = any(c.isupper() for c in password)
has_lower = any(c.islower() for c in password)
has_digit = any(c.isdigit() for c in password)
has_special = any(not c.isalnum() for c in password)

print("Password:", password)
print("Length   :", len(password))
print("Uppercase:", has_upper)
print("Lowercase:", has_lower)
print("Digit    :", has_digit)
print("Special  :", has_special)

score = sum([len(password) >= 8, has_upper, has_lower, has_digit, has_special])
if score == 5:
    print("Strength : Strong")
elif score >= 3:
    print("Strength : Medium")
else:
    print("Strength : Weak")`,
    output: `Password: Py@12note
Length   : 9
Uppercase: True
Lowercase: True
Digit    : True
Special  : True
Strength : Strong`,
    explanation:
      'any() returns True if at least one character satisfies the condition. sum() of booleans counts True values (True = 1) to compute the score.',
    viva: [
      {
        q: 'Why does sum([True, False, True]) return 2?',
        a: 'In Python, bool is a subclass of int where True is 1 and False is 0.',
      },
      {
        q: 'What does isalnum() check?',
        a: 'It returns True if a character is a letter or digit (no spaces or symbols).',
      },
    ],
  },

  /* ============================================================
     CLASS 12 - PYTHON PRACTICALS
     ============================================================ */
  {
    id: 'p12-factorial',
    class: 12,
    unit: 'Functions',
    title: 'Factorial: Iterative & Recursive Functions',
    language: 'python',
    concept: 'functions, recursion, base case',
    aim: 'Write iterative and recursive functions to compute the factorial of a number.',
    code: `def fact_iter(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def fact_rec(n):
    if n == 0 or n == 1:
        return 1
    return n * fact_rec(n - 1)

for n in range(0, 6):
    print(f"{n}! = {fact_iter(n):3}  (recursive: {fact_rec(n)})")`,
    output: `0! =   1  (recursive: 1)
1! =   1  (recursive: 1)
2! =   2  (recursive: 2)
3! =   6  (recursive: 6)
4! =  24  (recursive: 24)
5! = 120  (recursive: 120)`,
    explanation:
      'The iterative version multiplies numbers 2 to n in a loop. The recursive version uses the base case n = 0 or 1 and reduces each call by 1 until it reaches the base case.',
    viva: [
      {
        q: 'What is a base case in recursion?',
        a: 'The condition that stops further recursive calls and returns a direct value (here 0! = 1! = 1).',
      },
      {
        q: 'What happens if the base case is missing?',
        a: 'Recursion continues until the call stack overflows, raising RecursionError.',
      },
    ],
  },
  {
    id: 'p12-args',
    class: 12,
    unit: 'Functions',
    title: 'Function Arguments: Default, Keyword & *args',
    language: 'python',
    concept: 'parameter passing, default/keyword args',
    aim: 'Demonstrate positional, default, keyword and variable-length arguments in Python functions.',
    code: `def bill(item, price, qty=1, *discounts):
    total = price * qty
    for d in discounts:
        total -= total * d / 100
    return f"{item} x{qty}: Rs {total:.2f}"

def student(name, **details):
    print(f"{name}: {details}")

print(bill("Notebook", 60))
print(bill("Notebook", 60, 3))
print(bill("Pen", 10, 5, 10, 5))
print(bill(price=80, item="Dictionary", qty=2))

student("Aman", class_=12, section="A", marks=88)`,
    output: `Notebook x1: Rs 60.00
Notebook x3: Rs 180.00
Pen x5: Rs 42.75
Dictionary x2: Rs 160.00
Aman: {'class_': 12, 'section': 'A', 'marks': 88}`,
    explanation:
      'Default arguments take their default when omitted; keyword arguments are matched by name; *args collects extra positional arguments as a tuple and **kwargs collects extra keyword arguments as a dictionary.',
    viva: [
      {
        q: 'Can a default argument come before a non-default parameter?',
        a: 'No - all parameters with defaults must appear after parameters without defaults.',
      },
      {
        q: 'What type is discounts inside bill()?',
        a: 'A tuple, because it is collected by *discounts.',
      },
    ],
  },
  {
    id: 'p12-mutable-immutable',
    class: 12,
    unit: 'Functions',
    title: 'Mutable vs Immutable Arguments in Functions',
    language: 'python',
    concept: 'references, mutability, scope',
    aim: 'Show how passing lists versus ints/strings behaves inside a function.',
    code: `def modify_list(lst):
    lst.append(99)
    lst[0] = -1

def reassign_list(lst):
    lst = [1, 2, 3]

def modify_int(x):
    x += 10

nums = [10, 20, 30]
modify_list(nums)
print("After modify_list :", nums)

reassign_list(nums)
print("After reassign    :", nums)

n = 5
modify_int(n)
print("After modify_int  :", n)

def add_item(item, bucket=[]):
    bucket.append(item)
    return bucket

print("Default list call 1:", add_item("a"))
print("Default list call 2:", add_item("b"))`,
    output: `After modify_list : [-1, 20, 30, 99]
After reassign    : [-1, 20, 30, 99]
After modify_int  : 5
Default list call 1: ['a']
Default list call 2: ['a', 'b']`,
    explanation:
      'Lists are mutable: append() modifies the same object that the caller holds. Rebinding a local name or modifying an int does not affect the caller. Default arguments are evaluated once at function definition time, so a mutable default is shared across calls.',
    viva: [
      {
        q: 'Why does modify_int not change n?',
        a: 'Integers are immutable; x += 10 creates a new int bound to local name x.',
      },
      {
        q: 'How do you avoid the mutable default argument trap?',
        a: 'Use None as the default and create a fresh list inside the function: def f(bucket=None): bucket = [] if bucket is None else bucket.',
      },
    ],
  },
  {
    id: 'p12-exception',
    class: 12,
    unit: 'Exception Handling',
    title: 'Exception Handling Toolkit',
    language: 'python',
    concept: 'try, except, else, finally, raise',
    aim: 'Handle common runtime errors gracefully and show the complete try-except-else-finally flow.',
    code: `def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Error: cannot divide by zero")
        return None
    except TypeError:
        print("Error: please pass numbers")
        return None
    else:
        print("Division successful:", result)
        return result
    finally:
        print("-- divide() finished --")

divide(10, 2)
divide(10, 0)

# ValueError with user conversion
value = "abc"
try:
    number = int(value)
except ValueError:
    print(f"'{value}' is not a valid integer")

# Raising a custom exception
def withdraw(balance, amount):
    if amount > balance:
        raise ValueError("Insufficient balance")
    return balance - amount

try:
    withdraw(500, 700)
except ValueError as e:
    print("Exception caught:", e)`,
    output: `Division successful: 5.0
-- divide() finished --
Error: cannot divide by zero
-- divide() finished --
'abc' is not a valid integer
Exception caught: Insufficient balance`,
    explanation:
      'The try block runs risky code. Matching except blocks handle specific exceptions, else runs only when no exception occurred, and finally always runs. raise explicitly triggers an exception with a message.',
    viva: [
      {
        q: 'When does the else block of try run?',
        a: 'Only when the try block completes without raising any exception.',
      },
      {
        q: 'What is the difference between except Exception and catching specific exceptions?',
        a: 'Catching specific exceptions documents expected failures and avoids hiding unrelated bugs.',
      },
    ],
  },
  {
    id: 'p12-text-file',
    class: 12,
    unit: 'File Handling',
    title: 'Write, Read & Append a Text File',
    language: 'python',
    concept: 'open(), modes w/a/r, readlines()',
    aim: 'Create a text file, write lines, append a line, then read and display its contents.',
    code: `filename = "diary.txt"

with open(filename, "w") as f:
    f.write("Line 1: Python file handling\\n")
    f.write("Line 2: Text files store characters\\n")

with open(filename, "a") as f:
    f.write("Line 3: Appended with mode 'a'\\n")

with open(filename, "r") as f:
    lines = f.readlines()

print("Number of lines:", len(lines))
for i, line in enumerate(lines, start=1):
    print(f"{i}: {line.rstrip()}")

print("Contains 'Python'?", any("Python" in line for line in lines))`,
    output: `Number of lines: 3
1: Line 1: Python file handling
2: Line 2: Text files store characters
3: Line 3: Appended with mode 'a'
Contains 'Python'? True`,
    explanation:
      'Mode "w" creates or overwrites, "a" appends at the end, and "r" reads. Using with automatically closes the file even if an error occurs. readlines() returns a list where each element still includes its trailing newline, so rstrip() cleans display.',
    viva: [
      {
        q: 'What is the difference between write() and writelines()?',
        a: 'write() writes one string; writelines() writes each string from an iterable of strings (it does not add newlines automatically).',
      },
      {
        q: 'Why is with open(...) preferred?',
        a: 'It is a context manager that closes the file automatically and safely.',
      },
    ],
  },
  {
    id: 'p12-file-analysis',
    class: 12,
    unit: 'File Handling',
    title: "Analyse 'story.txt': Lines, Words & Vowel Lines",
    language: 'python',
    concept: 'file reading, text analysis',
    aim: 'Read the virtual story.txt file, count lines/words/characters and display lines starting with a vowel.',
    code: `filename = "story.txt"

with open(filename, "r") as f:
    lines = f.readlines()

line_count = len(lines)
word_count = sum(len(line.split()) for line in lines)
char_count = sum(len(line) for line in lines)

vowel_lines = [line.strip() for line in lines if line[:1].lower() in "aeiou"]
longest = max(lines, key=len).strip()

print("File        :", filename)
print("Lines       :", line_count)
print("Words       :", word_count)
print("Characters  :", char_count)
print("Vowel lines :", len(vowel_lines))
for l in vowel_lines:
    print("  ->", l)
print("Longest line:", longest)`,
    output: `File        : story.txt
Lines       : 4
Words       : 38
Characters  : 216
Vowel lines : 1
  -> Once upon a time, there was a small village nestled between green hills.
Longest line: Once upon a time, there was a small village nestled between green hills.`,
    explanation:
      'split() breaks each line into words, so summing len(line.split()) gives total words. line[:1] inspects the first character without raising IndexError on empty lines. The file is preloaded in the browser sandbox.',
    viva: [
      {
        q: 'Why does len(line) give 72 for the first line?',
        a: 'It includes every character in the line, including spaces, punctuation and the trailing newline.',
      },
      {
        q: 'How would you count only non-empty lines?',
        a: 'Filter with [line for line in lines if line.strip()] before counting.',
      },
    ],
  },
  {
    id: 'p12-pickle',
    class: 12,
    unit: 'File Handling',
    title: 'Binary File with Pickle: Student Records',
    language: 'python',
    concept: 'pickle.dump(), pickle.load(), binary mode',
    aim: 'Store a list of student dictionaries in a binary file using pickle, read it back and search a record.',
    code: `import pickle

students = [
    {"roll": 1, "name": "Aman Sharma", "marks": 85},
    {"roll": 2, "name": "Priya Verma", "marks": 92},
    {"roll": 3, "name": "Rohan Mehta", "marks": 78},
]

# Writing to a binary file
with open("students.dat", "wb") as f:
    pickle.dump(students, f)
print("Records written:", len(students))

# Reading from the binary file
with open("students.dat", "rb") as f:
    data = pickle.load(f)

print("Records read   :", len(data))
for s in data:
    print(f"  {s['roll']}. {s['name']} - {s['marks']}")

# Search by roll number
target = 2
found = next((s for s in data if s["roll"] == target), None)
print(f"Search roll {target}:", found if found else "Not found")`,
    output: `Records written: 3
Records read   : 3
  1. Aman Sharma - 85
  2. Priya Verma - 92
  3. Rohan Mehta - 78
Search roll 2: {'roll': 2, 'name': 'Priya Verma', 'marks': 92}`,
    explanation:
      'pickle serialises Python objects (lists, dicts, numbers) into a byte stream. Binary mode requires "wb" for writing and "rb" for reading. pickle.load() reconstructs the exact object that was stored.',
    viva: [
      {
        q: 'Why must pickle files be opened in binary mode?',
        a: 'pickle produces bytes, not text; binary mode prevents newline translation and encoding issues.',
      },
      {
        q: 'Is pickle safe to load from untrusted sources?',
        a: 'No - pickle can execute arbitrary code during unpickling, so only load files you trust.',
      },
    ],
  },
  {
    id: 'p12-csv',
    class: 12,
    unit: 'File Handling',
    title: 'CSV File Handling: Filter Seeded Records',
    language: 'python',
    concept: 'csv module, DictReader, writer',
    aim: 'Read the preloaded students.csv file, display students scoring 80 or more, and write a filtered CSV.',
    code: `import csv

toppers = []

with open("students.csv", "r", newline="") as f:
    reader = csv.DictReader(f)
    print("Columns:", reader.fieldnames)
    for row in reader:
        marks = int(row["marks"])
        if marks >= 80:
            toppers.append((row["name"], row["class"], marks))
            print(f"  {row['name']:<12} Class {row['class']}  {marks}")

with open("toppers.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["Name", "Class", "Marks"])
    for row in toppers:
        writer.writerow(row)

print("Toppers written to toppers.csv:", len(toppers))`,
    output: `Columns: ['roll_no', 'name', 'class', 'marks']
  Aman Sharma  Class 12  85
  Priya Verma  Class 12  92
  Sneha Reddy  Class 12  88
Toppers written to toppers.csv: 3`,
    explanation:
      'csv.DictReader treats the first row as field names and yields each record as a dictionary. Values read from CSV are strings, so int(row["marks"]) is needed for numeric comparison. csv.writer writes rows as comma-separated text.',
    viva: [
      {
        q: 'Why did we convert row["marks"] with int()?',
        a: 'CSV files store plain text; every field read by csv is returned as a string.',
      },
      {
        q: 'What is the advantage of opening CSV files with newline=""?',
        a: 'It lets the csv module handle embedded line breaks correctly across platforms.',
      },
    ],
  },
  {
    id: 'p12-stack',
    class: 12,
    unit: 'Data Structures',
    title: 'Stack using List: Push, Pop, Peek & Display',
    language: 'python',
    concept: 'LIFO, append(), pop(), stack operations',
    aim: 'Implement stack operations using a Python list and demonstrate LIFO behaviour.',
    code: `stack = []

def push(item):
    stack.append(item)
    print("Pushed:", item)

def pop_item():
    if not stack:
        print("Stack underflow!")
        return None
    item = stack.pop()
    print("Popped:", item)
    return item

def peek():
    if stack:
        print("Top element:", stack[-1])
    else:
        print("Stack is empty")

for value in [10, 20, 30, 40]:
    push(value)
print("Stack:", stack)
peek()
pop_item()
pop_item()
print("Stack:", stack)
peek()
print("Is empty?", len(stack) == 0)`,
    output: `Pushed: 10
Pushed: 20
Pushed: 30
Pushed: 40
Stack: [10, 20, 30, 40]
Top element: 40
Popped: 40
Popped: 30
Stack: [10, 20]
Top element: 20
Is empty? False`,
    explanation:
      'A stack follows Last-In-First-Out. append() pushes at the end, pop() removes from the end, and stack[-1] reads the top - all O(1) operations on a Python list.',
    viva: [
      {
        q: 'Why is pop() preferred over pop(0) for a stack?',
        a: 'pop() removes the last element in O(1); pop(0) shifts elements and takes O(n).',
      },
      {
        q: 'What are real-life applications of stacks?',
        a: 'Undo/redo, function call stack, expression evaluation, backtracking, browser history and balanced parentheses checking.',
      },
    ],
  },
  {
    id: 'p12-queue',
    class: 12,
    unit: 'Data Structures',
    title: 'Queue using List: Enqueue, Dequeue & Display',
    language: 'python',
    concept: 'FIFO, list front deletion',
    aim: 'Implement a linear queue using a Python list with enqueue, dequeue and display operations.',
    code: `from collections import deque

queue = deque()

def enqueue(item):
    queue.append(item)
    print("Enqueued:", item)

def dequeue():
    if not queue:
        print("Queue underflow!")
        return None
    item = queue.popleft()
    print("Dequeued:", item)
    return item

for value in ["Aman", "Priya", "Rohan", "Sneha"]:
    enqueue(value)
print("Queue:", list(queue))
dequeue()
dequeue()
print("Queue now:", list(queue))
dequeue()
dequeue()
dequeue()
print("Is empty?", len(queue) == 0)`,
    output: `Enqueued: Aman
Enqueued: Priya
Enqueued: Rohan
Enqueued: Sneha
Queue: ['Aman', 'Priya', 'Rohan', 'Sneha']
Dequeued: Aman
Dequeued: Priya
Queue now: ['Rohan', 'Sneha']
Dequeued: Rohan
Dequeued: Sneha
Queue underflow!
Is empty? True`,
    explanation:
      'A queue follows First-In-First-Out. Enqueue adds at the rear; dequeue removes from the front. collections.deque makes popleft() O(1), whereas list.pop(0) is O(n).',
    viva: [
      {
        q: 'How is a queue different from a stack?',
        a: 'Stacks remove the most recently added item (LIFO); queues remove the oldest item (FIFO).',
      },
      {
        q: 'What is the list-equivalent of popleft()?',
        a: 'list.pop(0), but it shifts every remaining element, making it slower for large queues.',
      },
    ],
  },
  {
    id: 'p12-balanced',
    class: 12,
    unit: 'Data Structures',
    title: 'Balanced Parentheses Checker using Stack',
    language: 'python',
    concept: 'stack application, bracket matching',
    aim: 'Use a stack to verify whether brackets in a string are correctly balanced.',
    code: `def is_balanced(expr):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in expr:
        if ch in "([{":
            stack.append(ch)
        elif ch in ")]}":
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
    return len(stack) == 0

tests = ["(a + b) * (c - d)", "[{()}]", "(a + b", "([)]", "(()())"]
for t in tests:
    print(f"{t:<20} -> {is_balanced(t)}")`,
    output: `(a + b) * (c - d)    -> True
[{()}]               -> True
(a + b               -> False
([)]                 -> False
(()())               -> True`,
    explanation:
      'Opening brackets are pushed onto the stack. A closing bracket must match the top; otherwise the string is unbalanced. At the end the stack must be empty.',
    viva: [
      {
        q: 'Why is a stack the right data structure here?',
        a: 'The most recently opened bracket must be closed first - exactly LIFO order.',
      },
      {
        q: 'Why does "([)]" return False?',
        a: 'When ")" arrives, the top of the stack is "[" which is not its matching opener.',
      },
    ],
  },
  {
    id: 'p12-search',
    class: 12,
    unit: 'Searching & Sorting',
    title: 'Linear Search & Binary Search',
    language: 'python',
    concept: 'searching algorithms, complexity',
    aim: 'Implement linear search on an unsorted list and binary search on a sorted list.',
    code: `def linear_search(arr, target):
    for i, value in enumerate(arr):
        if value == target:
            return i
    return -1

def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

data = [12, 25, 34, 45, 56, 67, 78, 89, 91]
print("List:", data)
print("Linear search 67 -> index", linear_search(data, 67))
print("Linear search 99 -> index", linear_search(data, 99))
print("Binary search 67 -> index", binary_search(data, 67))
print("Binary search 12 -> index", binary_search(data, 12))
print("Binary search 99 -> index", binary_search(data, 99))`,
    output: `List: [12, 25, 34, 45, 56, 67, 78, 89, 91]
Linear search 67 -> index 5
Linear search 99 -> index -1
Binary search 67 -> index 5
Binary search 12 -> index 0
Binary search 99 -> index -1`,
    explanation:
      'Linear search checks every element in O(n). Binary search repeatedly halves the search interval on a sorted list, taking O(log n) comparisons.',
    viva: [
      {
        q: 'Can binary search work on an unsorted list?',
        a: 'No - it relies on the list being sorted so it can discard half of the search space.',
      },
      {
        q: 'Why is mid computed as (low + high) // 2?',
        a: 'It gives the integer middle index; in languages with fixed-size ints, low + (high - low) // 2 avoids overflow.',
      },
    ],
  },
  {
    id: 'p12-bubble-sort',
    class: 12,
    unit: 'Searching & Sorting',
    title: 'Bubble Sort with Pass Counter',
    language: 'python',
    concept: 'sorting, nested loops, swapping',
    aim: 'Sort a list in ascending order using bubble sort and count the passes performed.',
    code: `def bubble_sort(arr):
    a = arr.copy()
    n = len(a)
    passes = 0
    for i in range(n - 1):
        swapped = False
        passes += 1
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a, passes

nums = [64, 34, 25, 12, 22, 11, 90]
sorted_nums, passes = bubble_sort(nums)
print("Original :", nums)
print("Sorted   :", sorted_nums)
print("Passes   :", passes)
print("Already sorted test:", bubble_sort([1, 2, 3, 4]))`,
    output: `Original : [64, 34, 25, 12, 22, 11, 90]
Sorted   : [11, 12, 22, 25, 34, 64, 90]
Passes   : 6
Already sorted test: ([1, 2, 3, 4], 1)`,
    explanation:
      'Each pass compares adjacent pairs and swaps them if out of order, bubbling the largest unsorted element to the end. The swapped flag stops early if a pass makes no swaps.',
    viva: [
      {
        q: 'What is the worst-case time complexity of bubble sort?',
        a: 'O(n²) comparisons and swaps when the list is reverse sorted.',
      },
      {
        q: 'Why does the inner loop run up to n - 1 - i?',
        a: 'After i passes, the last i elements are already in their final sorted positions.',
      },
    ],
  },
  {
    id: 'p12-insertion-sort',
    class: 12,
    unit: 'Searching & Sorting',
    title: 'Insertion Sort',
    language: 'python',
    concept: 'sorting, shifting elements',
    aim: 'Sort a list using insertion sort by inserting each element into its correct position in the sorted part.',
    code: `def insertion_sort(arr):
    a = arr.copy()
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
        print(f"After inserting {key:2}: {a}")
    return a

nums = [29, 10, 14, 37, 13]
print("Original:", nums)
result = insertion_sort(nums)
print("Sorted  :", result)`,
    output: `Original: [29, 10, 14, 37, 13]
After inserting 10: [10, 29, 14, 37, 13]
After inserting 14: [10, 14, 29, 37, 13]
After inserting 37: [10, 14, 29, 37, 13]
After inserting 13: [10, 13, 14, 29, 37]
Sorted  : [10, 13, 14, 29, 37]`,
    explanation:
      'Insertion sort grows a sorted prefix one element at a time. Elements larger than the key shift right until the correct slot is found, then the key is placed there.',
    viva: [
      {
        q: 'When is insertion sort especially efficient?',
        a: 'On small or nearly sorted lists - each element moves only a few positions.',
      },
      {
        q: 'Is insertion sort stable?',
        a: 'Yes - equal elements keep their relative order because we shift only when a[j] > key.',
      },
    ],
  },
  {
    id: 'p12-generators',
    class: 12,
    unit: 'Functions',
    title: 'Generator Functions with yield',
    language: 'python',
    concept: 'yield, lazy evaluation, iteration',
    aim: 'Create generator functions for even numbers and Fibonacci terms and consume values with next() and a loop.',
    code: `def even_numbers(limit):
    for n in range(2, limit + 1, 2):
        yield n

def fibonacci(count):
    a, b = 0, 1
    for _ in range(count):
        yield a
        a, b = b, a + b

evens = even_numbers(10)
print("First 3 evens:", next(evens), next(evens), next(evens))
print("Remaining    :", list(evens))

fib = fibonacci(8)
print("Fibonacci    :", list(fib))

squares = (x * x for x in range(1, 6))
print("Squares      :", list(squares))`,
    output: `First 3 evens: 2 4 6
Remaining    : [8, 10]
Fibonacci    : [0, 1, 1, 2, 3, 5, 8, 13]
Squares      : [1, 4, 9, 16, 25]`,
    explanation:
      'A generator returns an iterator that yields values lazily. next() fetches the next yielded value and resumes execution from where it paused. Generator expressions like (x*x for x in ...) are compact lazy generators.',
    viva: [
      {
        q: 'What is the difference between return and yield?',
        a: 'return ends the function and returns one value; yield pauses the function, emits a value, and resumes later.',
      },
      {
        q: 'Why are generators memory-efficient?',
        a: 'They produce values one at a time on demand instead of storing the entire sequence in memory.',
      },
    ],
  },
  {
    id: 'p12-student-menu',
    class: 12,
    unit: 'Dictionaries',
    title: 'Student Record Manager using Dictionary',
    language: 'python',
    concept: 'dictionary CRUD, loops, functions',
    aim: 'Perform create, read, update and delete operations on a dictionary of student records.',
    code: `students = {
    "Aman": 85,
    "Priya": 92,
    "Rohan": 78,
}

def add_student(name, marks):
    if name in students:
        print(f"{name} already exists!")
    else:
        students[name] = marks
        print(f"Added {name} with {marks} marks")

def update_marks(name, marks):
    if name in students:
        students[name] = marks
        print(f"Updated {name} to {marks}")
    else:
        print(name, "not found")

def delete_student(name):
    if students.pop(name, None) is not None:
        print(f"Deleted {name}")
    else:
        print(name, "not found")

add_student("Sneha", 88)
update_marks("Rohan", 82)
delete_student("Aman")
delete_student("Karan")

print("Records:", students)
print("Topper :", max(students, key=students.get), "-", max(students.values()))
print("Average:", round(sum(students.values()) / len(students), 2))`,
    output: `Added Sneha with 88 marks
Updated Rohan to 82
Deleted Aman
Karan not found
Records: {'Priya': 92, 'Rohan': 82, 'Sneha': 88}
Topper : Priya - 92
Average: 87.33`,
    explanation:
      'A dictionary keyed by name supports fast lookup and update. pop(name, None) deletes a key if present without raising KeyError; max(dict, key=dict.get) finds the key with the highest value.',
    viva: [
      {
        q: 'Why does delete_student use pop(name, None) instead of del?',
        a: 'pop(name, None) returns None safely when the key is missing; del raises KeyError.',
      },
      {
        q: 'How can you iterate over marks sorted by student name?',
        a: 'Use for name in sorted(students): print(name, students[name]).',
      },
    ],
  },

  /* ============================================================
     CLASS 12 - SQL PRACTICALS
     ============================================================ */
  {
    id: 'sql-select',
    class: 12,
    unit: 'Database & SQL',
    title: 'SELECT, WHERE & ORDER BY',
    language: 'sql',
    concept: 'DQL basics, filtering, sorting',
    aim: 'Display all students from Class 12, sorted by marks from highest to lowest.',
    code: `SELECT roll_no, name, class, marks
FROM students
WHERE class = 12
ORDER BY marks DESC;`,
    output: `roll_no | name        | class | marks
2       | Priya Verma | 12    | 92
4       | Sneha Reddy | 12    | 88
1       | Aman Sharma | 12    | 85`,
    explanation:
      'SELECT chooses columns, FROM names the table, WHERE filters rows, and ORDER BY marks DESC sorts results highest-first. The semicolon terminates the statement.',
    viva: [
      {
        q: 'What is the default sorting order of ORDER BY?',
        a: 'Ascending (ASC). Use DESC for descending order.',
      },
      {
        q: 'How do you select all columns?',
        a: 'Use SELECT * FROM table_name; - the asterisk is a wildcard for all columns.',
      },
    ],
  },
  {
    id: 'sql-aggregate',
    class: 12,
    unit: 'Database & SQL',
    title: 'Aggregate Functions & GROUP BY',
    language: 'sql',
    concept: 'COUNT, AVG, MAX, MIN, GROUP BY',
    aim: 'Show class-wise student count, average, highest and lowest marks.',
    code: `SELECT class,
       COUNT(*) AS students,
       ROUND(AVG(marks), 1) AS avg_marks,
       MAX(marks) AS highest,
       MIN(marks) AS lowest
FROM students
GROUP BY class
ORDER BY class;`,
    output: `class | students | avg_marks | highest | lowest
11    | 2        | 76        | 78      | 74
12    | 3        | 88.3      | 92      | 85`,
    explanation:
      'Aggregate functions summarise multiple rows into one value. GROUP BY creates one group per distinct class, and the aggregate functions are computed for each group separately.',
    viva: [
      {
        q: 'What is the difference between WHERE and HAVING?',
        a: 'WHERE filters rows before grouping; HAVING filters groups after aggregate functions are applied.',
      },
      {
        q: 'Why is class included in the SELECT list?',
        a: 'Columns in SELECT that are not aggregated must appear in GROUP BY.',
      },
    ],
  },
  {
    id: 'sql-string-functions',
    class: 12,
    unit: 'Database & SQL',
    title: 'String Functions in SQL',
    language: 'sql',
    concept: 'UPPER, LOWER, LENGTH, SUBSTR, CONCAT',
    aim: 'Use SQL string functions to format student names and create username-like codes.',
    code: `SELECT roll_no,
       UPPER(name) AS upper_name,
       LOWER(name) AS lower_name,
       LENGTH(name) AS name_len,
       SUBSTR(name, 1, 4) AS first4,
       CONCAT(SUBSTR(LOWER(name), 1, 4), roll_no) AS user_id
FROM students
ORDER BY roll_no;`,
    output: `roll_no | upper_name  | lower_name  | name_len | first4 | user_id
1       | AMAN SHARMA | aman sharma | 11       | Aman   | aman1
2       | PRIYA VERMA | priya verma | 11       | Priy   | priy2
3       | ROHAN MEHTA | rohan mehta | 11       | Roha   | roha3
4       | SNEHA REDDY | sneha reddy | 11       | Sneh   | sneh4
5       | KARAN SINGH | karan singh | 11       | Kara   | kara5`,
    explanation:
      'String functions return new formatted values without changing the stored data. SUBSTR(name, 1, 4) starts at position 1 and takes 4 characters; CONCAT joins strings.',
    viva: [
      {
        q: 'Are SQL string positions 1-based or 0-based?',
        a: 'SQL string functions are 1-based - position 1 is the first character.',
      },
      {
        q: 'What is the difference between LENGTH and CHAR_LENGTH in MySQL?',
        a: 'LENGTH returns bytes; CHAR_LENGTH returns characters. For ASCII text they are equal.',
      },
    ],
  },
  {
    id: 'sql-join',
    class: 12,
    unit: 'Database & SQL',
    title: 'Joining Students and Scores',
    language: 'sql',
    concept: 'INNER JOIN, table aliases',
    aim: 'Display each student name with the subjects they scored in, using an INNER JOIN.',
    code: `SELECT s.roll_no,
       s.name,
       sc.subject,
       sc.score
FROM students s
INNER JOIN scores sc ON s.roll_no = sc.roll_no
ORDER BY s.roll_no, sc.subject;`,
    output: `roll_no | name        | subject | score
1       | Aman Sharma | Python  | 85
1       | Aman Sharma | SQL     | 80
2       | Priya Verma | Python  | 92
3       | Rohan Mehta | Python  | 78
4       | Sneha Reddy | SQL     | 88`,
    explanation:
      'INNER JOIN combines rows from two tables where the join condition matches. Table aliases (s, sc) keep qualified column names short and readable.',
    viva: [
      {
        q: 'What happens to students with no scores in an INNER JOIN?',
        a: 'They are excluded; use LEFT JOIN to keep all students with NULL for missing scores.',
      },
      {
        q: 'Why qualify columns as s.name and s.roll_no?',
        a: 'To avoid ambiguity when both tables share column names like roll_no.',
      },
    ],
  },
  {
    id: 'sql-dml',
    class: 12,
    unit: 'Database & SQL',
    title: 'DML: INSERT, UPDATE & DELETE',
    language: 'sql',
    concept: 'data manipulation, transactions',
    aim: 'Insert a new student, update marks, delete a record, and verify the final table.',
    code: `INSERT OR REPLACE INTO students (roll_no, name, class, marks)
VALUES (6, 'Isha Nair', 12, 81);

UPDATE students
SET marks = marks + 2
WHERE class = 11;

DELETE FROM students WHERE roll_no = 5;

SELECT roll_no, name, class, marks
FROM students
ORDER BY roll_no;`,
    output: `roll_no | name        | class | marks
1       | Aman Sharma | 12    | 85
2       | Priya Verma | 12    | 92
3       | Rohan Mehta | 11    | 80
4       | Sneha Reddy | 12    | 88
6       | Isha Nair   | 12    | 81`,
    explanation:
      'INSERT adds a row, UPDATE changes existing rows that match WHERE, and DELETE removes rows. Always include a WHERE clause in UPDATE/DELETE unless you intend to affect the whole table.',
    viva: [
      {
        q: 'What happens if you omit WHERE in an UPDATE statement?',
        a: 'Every row in the table is updated.',
      },
      {
        q: 'What does INSERT OR REPLACE do here?',
        a: 'It inserts row 6, or replaces it if a row with the same primary key already exists (SQLite syntax).',
      },
    ],
  },
  {
    id: 'sql-ddl',
    class: 12,
    unit: 'Database & SQL',
    title: 'DDL: CREATE TABLE with Constraints',
    language: 'sql',
    concept: 'CREATE TABLE, PRIMARY KEY, NOT NULL, DEFAULT',
    aim: 'Create a library table with constraints, insert sample books and query it.',
    code: `CREATE TABLE IF NOT EXISTS library (
  book_id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  price REAL DEFAULT 0,
  available INTEGER DEFAULT 1
);

INSERT OR IGNORE INTO library (book_id, title, author, price) VALUES
  (1, 'Let Us Python', 'Yashavant Kanetkar', 399.0),
  (2, 'Computer Science with Python', 'Preeti Arora', 520.5),
  (3, 'Python Crash Course', 'Eric Matthes', 650.0);

SELECT book_id, title, author, price, available
FROM library
ORDER BY price DESC;`,
    output: `book_id | title                        | author             | price | available
3       | Python Crash Course          | Eric Matthes       | 650   | 1
2       | Computer Science with Python | Preeti Arora       | 520.5 | 1
1       | Let Us Python                | Yashavant Kanetkar | 399   | 1`,
    explanation:
      'DDL commands define structure. PRIMARY KEY uniquely identifies rows, NOT NULL rejects missing values, and DEFAULT supplies a value when one is not given. INSERT OR IGNORE skips duplicates on re-run.',
    viva: [
      {
        q: 'What is the difference between DDL and DML?',
        a: 'DDL (CREATE, ALTER, DROP) defines/changes structures; DML (INSERT, UPDATE, DELETE) works with the data inside tables.',
      },
      {
        q: 'Can a table have more than one PRIMARY KEY?',
        a: 'Only one primary key constraint, but it may be composite (spanning multiple columns).',
      },
    ],
  },
];

export const practicalStats = {
  total: practicals.length,
  python: practicals.filter((p) => p.language === 'python').length,
  sql: practicals.filter((p) => p.language === 'sql').length,
  class11: practicals.filter((p) => p.class === 11).length,
  class12: practicals.filter((p) => p.class === 12).length,
};
