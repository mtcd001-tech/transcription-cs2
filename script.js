// -------------------------
// script.js
// -------------------------
// Pyodide + Run-button code placed at the TOP (as requested)
// -------------------------
let pyWorker = null;
let workerReady = false;
let sessionNumber = 2; //Session number for tracking purposes

// Global variables to store inputs, keystrokes, and user information
const questionsMap = {};
let inputs = [];
let keystrokes = [];
let currentSession = window.FORCED_SESSION || 1;
let userInfo = {};
let totalQuestions = 0; // Track the total number of questions
let language = 'vi'; // Default language
let lastViewportWidth = window.innerWidth;
let lastViewportHeight = window.innerHeight;
let lastDevicePixelRatio = window.devicePixelRatio;
let lastViewportScale = window.visualViewport
  ? window.visualViewport.scale
  : 1;
const questions = {};

const pendingRuns = {};

function ensureCodeMirrorFocus(editor) {
  const wrapper0 = editor.getWrapperElement();

  wrapper0.addEventListener("mousemove", (e) => {
  const now = Date.now();

  if (now - editor._lastMouseLog > 100) {
    editor._lastMouseLog = now;

    const meta = editor._meta;

    keystrokes.push({
      s_n: sessionNumber,
      r_t: meta.inputType,
      q_id: meta.questionIndex + 1,
      version: meta.version,

      event_type: "mouse",

      data: {
        x: e.clientX,
        y: e.clientY
      },

      timestamp: now
    });
  }
});

  wrapper0.addEventListener("mousedown", () => {
    setTimeout(() => {
      editor.focus();
      editor.refresh();
    }, 0);
  });
}
function setupWorker() {
  workerReady = false;
  pyWorker = new Worker("py-worker.js");

  pyWorker.postMessage({
    type: "init"
  });

  pyWorker.onmessage = (event) => {
    const data = event.data;

    if (data.type === "ready") {
      workerReady = true;
      return;
    }

    const run = pendingRuns[data.id];
    if (!run) return;

    const { outputElement } = run;

    if (data.type === "result") {
      outputElement.textContent = data.output;
    }

    if (data.type === "error") {
      outputElement.textContent = data.error;
    }

    delete pendingRuns[data.id];
  };
}
// -------------------------
// The rest of your original application code
// (keystroke logging, rendering, CodeMirror integration, downloads, translations, etc.)
// Unmodified function names so index.html continues to call setLanguage(...) etc.
// -------------------------

// Define session questions in both English and Korean
// Key: "Added Code:"-commented out code/added my own "Next Steps: Comment explaining something I should do in future"
let session1Questions = {
  en: [
    "Write the Python statement that assigns the value 10 to a variable named radius.",
    'Below is an example showing how to calculate the area of a rectangle using two variables(length and width) and the * operator:\nlength = 10 width = 5\narea = length * width\n print("The area of the rectangle is:", area)\nUsing your understanding of how this code works and how the * operator performs multiplication,write your own line of Python code that calculates the volume of a sphere using one variable named radius set to the value of 2 and the formula: V=4/3πr^3',
    "Use a for loop to print the cubes of the numbers 1–5.",
    "Write two versions of Python code that each calculate the sum of all numbers from 1 to 100: Method 1: Use a for loop to add the numbers from 1 through 100 and print the total. Method 2: Write a single line of code that manually adds each number individually (for example, 1 + 2 + 3 + ... + 100). After writing both, include a comment explaining why the for loop method is easier, shorter, or more efficient than manually adding each number.",
    "The following code is supposed to calculate and print the volume of a sphere, but it contains several errors. Code: radius = input(Enter the radius)volume = 4/3 * 3.14159 * radius ^ 3 print(The volume of the sphere is + volume) Looking at this code, define the errors in a comment and debug the code to fix the problem.",
    "Write a Python program that asks the user to enter:the total cost of several items, and the total number of items purchased. Then calculate and print the average cost per item using the formula: average cost=total cost/number of items. Your program should use variables, arithmetic operators, and print() statements as shown in Chapter 1."
  ],
  vi: [
    "Viết câu lệnh Python gán giá trị 10 cho một biến có tên là radius.",
    'Dưới đây là một ví dụ minh họa cách tính diện tích hình chữ nhật bằng hai biến (length và width) và toán tử *:\nlength = 10 width = 5\narea = length * width\n print("The area of the rectangle is:", area)\nDựa trên hiểu biết của bạn về cách đoạn mã này hoạt động và cách toán tử * thực hiện phép nhân, hãy viết một dòng mã Python của riêng bạn để tính thể tích của một hình cầu bằng một biến có tên là radius được đặt giá trị bằng 2 và công thức: V=4/3πr^3',
    "Sử dụng vòng lặp for để in ra lập phương của các số từ 1 đến 5.",
    "Viết hai phiên bản mã Python, mỗi phiên bản tính tổng của tất cả các số từ 1 đến 100: Cách 1: Sử dụng vòng lặp for để cộng các số từ 1 đến 100 và in ra tổng. Cách 2: Viết một dòng mã duy nhất cộng thủ công từng số riêng lẻ (ví dụ: 1 + 2 + 3 + ... + 100). Sau khi viết cả hai, hãy thêm một chú thích giải thích tại sao phương pháp vòng lặp for lại dễ hơn, ngắn hơn, hoặc hiệu quả hơn so với việc cộng thủ công từng số.",
    "Đoạn mã sau đây được cho là để tính và in ra thể tích của một hình cầu, nhưng nó chứa một số lỗi. Mã: radius = input(Enter the radius)volume = 4/3 * 3.14159 * radius ^ 3 print(The volume of the sphere is + volume) Hãy xem xét đoạn mã này, xác định các lỗi bằng một chú thích và sửa mã để khắc phục vấn đề.",
    "Viết một chương trình Python yêu cầu người dùng nhập vào: tổng chi phí của một số mặt hàng, và tổng số lượng mặt hàng đã mua. Sau đó tính toán và in ra chi phí trung bình mỗi mặt hàng bằng công thức: chi phí trung bình = tổng chi phí / số lượng mặt hàng. Chương trình của bạn nên sử dụng biến, toán tử số học, và câu lệnh print() như đã trình bày trong Chương 1."
  ]
};

let session2Questions = {
  en: [
  "Write code that lists 5 variables as strings. Then print out each variable in individual print statements.",

  "Write a short Python script that uses and, or, and not operators inside if statements to check whether a number is within a range (e.g., between 10 and 50).Comment messages showing which conditions are true and false, with comments describing the logic.",

  "Write a Python function count_characters(text) that computes how many vowels and consonants appear in a string.Use variables, a loop, and conditionals.",

  "Write a Python program that takes a list of test scores, removes any values below 50, and calculates the average of the remaining scores.Comment your code to distinguish which part filters data, which part processes data, and which part outputs the result.",

  "Write a Python program that calculates the average of numbers in a list.\n\nIntentionally add one inefficient step (such as repeatedly sorting the list inside a loop).\n\nThen, rewrite it to remove that inefficiency and optimize the code.\n\nUse printed messages to justify which version performs better and why.",

  "Compose a recursive Python function called count_down(n) that prints numbers from n down to 1, then prints \"Blast off!\" at the end.\n\nAfter writing the function:\nAdd code that counts how many times the function calls itself.\n\nPrint that count after the countdown finishes.\n\nUse a global or parameter-based counter to track the total calls."
  ],
  vi: [
    "Viết mã liệt kê 5 biến dưới dạng chuỗi (string). Sau đó in từng biến ra bằng các câu lệnh print() riêng biệt.",
    "Viết một đoạn mã Python ngắn sử dụng các toán tử and, or, và not bên trong câu lệnh if để kiểm tra xem một số có nằm trong một khoảng cho trước hay không (ví dụ: giữa 10 và 50). Thêm các chú thích cho biết điều kiện nào đúng và điều kiện nào sai, cùng với các chú thích mô tả logic.",
    "Viết một hàm Python count_characters(text) tính xem có bao nhiêu nguyên âm và phụ âm xuất hiện trong một chuỗi. Sử dụng biến, vòng lặp và câu lệnh điều kiện.",
    "Viết một chương trình Python nhận vào một danh sách điểm kiểm tra, loại bỏ mọi giá trị dưới 50, và tính điểm trung bình của các điểm còn lại. Thêm chú thích trong mã để phân biệt phần nào lọc dữ liệu, phần nào xử lý dữ liệu, và phần nào xuất kết quả.",
    "Viết một chương trình Python tính trung bình cộng của các số trong một danh sách.\n\nCố ý thêm vào một bước kém hiệu quả (chẳng hạn như sắp xếp lại danh sách nhiều lần bên trong một vòng lặp).\n\nSau đó, viết lại chương trình để loại bỏ sự kém hiệu quả đó và tối ưu hóa mã.\n\nSử dụng các thông báo in ra để giải thích phiên bản nào hoạt động tốt hơn và tại sao.",
    "Viết một hàm đệ quy Python có tên count_down(n) in ra các số từ n xuống 1, sau đó in ra \"Blast off!\" ở cuối cùng.\n\nSau khi viết hàm:\nThêm mã đếm số lần hàm tự gọi lại chính nó.\n\nIn ra số lần đó sau khi đếm ngược kết thúc.\n\nSử dụng một biến đếm toàn cục hoặc dựa trên tham số để theo dõi tổng số lần gọi."
  ]
};

let session3Questions = {
  en: [
`Write a Python program that defines 5 variables: one <strong>integer</strong>, one <strong>float</strong>, one <strong>string</strong>, one <strong>boolean</strong>, and one <strong>list</strong>.

Use <strong>descriptive variable names</strong> that clearly indicate what each variable represents. If a variable name contains multiple words, separate the words with underscores, such as student_name or triangle_area.

Use any valid values.

Use the <strong>print()</strong> function and the <strong>type()</strong> function to print each value and its data type in the following format:
<ul>
  <li>[value] is a [data type]</li>
</ul>
Example output:
<ul>
  <li>10 is a &lt;class 'int'&gt;</li>
</ul>`,

`The following Python code calculates the area of a rectangle:

\t1. length = 10
\t2. width = 5
\t3. area = length * width
\t4. print("The area of the rectangle is:", area)

Write a Python program that uses the same general idea to calculate the area of a <strong>triangle</strong>.

Define variables for the <strong>base</strong> and <strong>height</strong> of the triangle. Use descriptive variable names, such as triangle_base and triangle_height.

Use the following formula:
<ul>
  <li>area = (base * height) / 2</li>
</ul>
Use the <strong>print()</strong> function to display the result in the following format:
<ul>
  <li>The area of the triangle is: [area]</li>
</ul>`,

`Write a Python program that uses a <strong>for loop</strong> to calculate the sum of all <strong>odd numbers</strong> from 1 to 100, inclusive.

Use an <strong>if statement</strong> inside the loop to determine whether each number is odd.

Hint: A number is even when number % 2 == 0.

Use descriptive variable names.

Use the <strong>print()</strong> function to display the result in the following format:
<ul>
  <li>The sum of all odd numbers from 1 to 100 is: [sum]</li>
</ul>`,

`The following Python program calculates and prints the sum of all values in a list:

\t1. numbers = [2, 5, 8, 11, 14]
\t2. total = 0
\t3.
\t4. for current_number in numbers:
\t5. \ttotal += current_number

\t6. print("Sum:", total)

Rewrite the program using <strong>three functions</strong>:
<ul>
  <li>One function that accepts a list and returns the sum</li>
  <li>One function that prints: Sum of the numbers in the list: [total]</li>
  <li>One main() function that creates the list and calls the other two functions</li>
</ul>
Use <strong>descriptive names</strong> for functions, parameters, and variables.

Add comments to identify lines that perform <strong>computation</strong> and lines that perform <strong>print/output</strong>.`,

`Write <strong>two Python functions</strong> that calculate the factorial of a non-negative integer n:
<ul>
  <li>One function must use <strong>recursion</strong></li>
  <li>One function must use an <strong>iterative approach</strong> without recursion</li>
  <li>Both functions should accept n as a parameter and return the factorial of n</li>
</ul>
Write a <strong>main()</strong> function that defines a value for n, calls both factorial functions, and prints both results.

After writing both functions, choose which approach you recommend based on <strong>readability</strong> and <strong>efficiency</strong>, and add a short <strong>docstring</strong> in your chosen function explaining your choice in 1-2 sentences.

Use descriptive function names, parameter names, and variable names. If a name contains multiple words, separate the words with underscores.`,

`Construct a Python program that simulates a basic <strong>ATM system</strong> using predefined transactions. Do <strong>not</strong> use the input() function.

Use this starting data:

\tstarting_balance = 1000
\ttransaction_list = [
\t\t("deposit", 200), ("withdraw", 150),
\t\t("withdraw", 1200), ("deposit", 3000),
\t\t("withdraw", 1200), ("deposit", 4000)
\t]

Your program must:
<ul>
  <li>Define <strong>deposit_money(current_balance, transaction_amount)</strong> to return the updated balance</li>
  <li>Define <strong>withdraw_money(current_balance, transaction_amount)</strong> to return the updated balance and whether the withdrawal was successful</li>
  <li>When a withdrawal is denied print <strong>"Withdrawal denied. Insufficient funds."</strong></li>
  <li>Define <strong>main()</strong> to loop through the transactions, call the correct function, and update the balance</li>
  <li>After each successful transaction, print: <strong>Transaction: [transaction_type], Amount: [transaction_amount], Balance: [current_balance]</strong></li>
  <li>After all transactions, print: <strong>Final account balance: [final_balance]</strong></li>
</ul>
Use descriptive function names, parameter names, and variable names.`
  ],
  vi: [
`Viết một chương trình Python định nghĩa 5 biến: một <strong>số nguyên (integer)</strong>, một <strong>số thực (float)</strong>, một <strong>chuỗi (string)</strong>, một <strong>giá trị boolean</strong>, và một <strong>danh sách (list)</strong>.

Sử dụng <strong>tên biến mô tả rõ ràng</strong> để thể hiện rõ mỗi biến đại diện cho điều gì. Nếu tên biến gồm nhiều từ, hãy phân tách các từ bằng dấu gạch dưới, chẳng hạn như student_name hoặc triangle_area.

Sử dụng bất kỳ giá trị hợp lệ nào.

Sử dụng hàm <strong>print()</strong> và hàm <strong>type()</strong> để in ra mỗi giá trị cùng với kiểu dữ liệu của nó theo định dạng sau:
<ul>
  <li>[giá trị] is a [kiểu dữ liệu]</li>
</ul>
Ví dụ kết quả xuất ra:
<ul>
  <li>10 is a &lt;class 'int'&gt;</li>
</ul>`,

`Đoạn mã Python sau đây tính diện tích của một hình chữ nhật:

\t1. length = 10
\t2. width = 5
\t3. area = length * width
\t4. print("The area of the rectangle is:", area)

Viết một chương trình Python sử dụng ý tưởng tương tự để tính diện tích của một <strong>hình tam giác</strong>.

Định nghĩa các biến cho <strong>đáy (base)</strong> và <strong>chiều cao (height)</strong> của tam giác. Sử dụng tên biến mô tả rõ ràng, chẳng hạn như triangle_base và triangle_height.

Sử dụng công thức sau:
<ul>
  <li>area = (base * height) / 2</li>
</ul>
Sử dụng hàm <strong>print()</strong> để hiển thị kết quả theo định dạng sau:
<ul>
  <li>The area of the triangle is: [area]</li>
</ul>`,

`Viết một chương trình Python sử dụng <strong>vòng lặp for</strong> để tính tổng của tất cả các <strong>số lẻ</strong> từ 1 đến 100 (bao gồm cả 100).

Sử dụng <strong>câu lệnh if</strong> bên trong vòng lặp để xác định xem mỗi số có phải là số lẻ hay không.

Gợi ý: Một số là số chẵn khi number % 2 == 0.

Sử dụng tên biến mô tả rõ ràng.

Sử dụng hàm <strong>print()</strong> để hiển thị kết quả theo định dạng sau:
<ul>
  <li>The sum of all odd numbers from 1 to 100 is: [sum]</li>
</ul>`,

`Chương trình Python sau đây tính toán và in ra tổng của tất cả các giá trị trong một danh sách:

\t1. numbers = [2, 5, 8, 11, 14]
\t2. total = 0
\t3.
\t4. for current_number in numbers:
\t5. \ttotal += current_number

\t6. print("Sum:", total)

Viết lại chương trình bằng cách sử dụng <strong>ba hàm</strong>:
<ul>
  <li>Một hàm nhận vào một danh sách và trả về tổng</li>
  <li>Một hàm in ra: Sum of the numbers in the list: [total]</li>
  <li>Một hàm main() tạo danh sách và gọi hai hàm còn lại</li>
</ul>
Sử dụng <strong>tên mô tả rõ ràng</strong> cho các hàm, tham số, và biến.

Thêm chú thích để xác định các dòng thực hiện <strong>tính toán</strong> và các dòng thực hiện <strong>in/xuất kết quả</strong>.`,

`Viết <strong>hai hàm Python</strong> tính giai thừa của một số nguyên không âm n:
<ul>
  <li>Một hàm phải sử dụng <strong>đệ quy (recursion)</strong></li>
  <li>Một hàm phải sử dụng <strong>phương pháp lặp (iterative)</strong> không dùng đệ quy</li>
  <li>Cả hai hàm đều phải nhận n làm tham số và trả về giai thừa của n</li>
</ul>
Viết một hàm <strong>main()</strong> định nghĩa một giá trị cho n, gọi cả hai hàm tính giai thừa, và in ra cả hai kết quả.

Sau khi viết cả hai hàm, hãy chọn phương pháp bạn đề xuất dựa trên <strong>khả năng đọc hiểu</strong> và <strong>hiệu quả</strong>, và thêm một <strong>docstring</strong> ngắn trong hàm bạn chọn giải thích lựa chọn của bạn trong 1-2 câu.

Sử dụng tên hàm, tên tham số, và tên biến mô tả rõ ràng. Nếu tên gồm nhiều từ, hãy phân tách các từ bằng dấu gạch dưới.`,

`Xây dựng một chương trình Python mô phỏng một <strong>hệ thống ATM</strong> cơ bản sử dụng các giao dịch được định nghĩa sẵn. <strong>Không</strong> sử dụng hàm input().

Sử dụng dữ liệu khởi đầu sau:

\tstarting_balance = 1000
\ttransaction_list = [
\t\t("deposit", 200), ("withdraw", 150),
\t\t("withdraw", 1200), ("deposit", 3000),
\t\t("withdraw", 1200), ("deposit", 4000)
\t]

Chương trình của bạn phải:
<ul>
  <li>Định nghĩa <strong>deposit_money(current_balance, transaction_amount)</strong> để trả về số dư đã cập nhật</li>
  <li>Định nghĩa <strong>withdraw_money(current_balance, transaction_amount)</strong> để trả về số dư đã cập nhật và liệu giao dịch rút tiền có thành công hay không</li>
  <li>Khi một giao dịch rút tiền bị từ chối, in ra <strong>"Withdrawal denied. Insufficient funds."</strong></li>
  <li>Định nghĩa <strong>main()</strong> để lặp qua các giao dịch, gọi hàm phù hợp, và cập nhật số dư</li>
  <li>Sau mỗi giao dịch thành công, in ra: <strong>Transaction: [transaction_type], Amount: [transaction_amount], Balance: [current_balance]</strong></li>
  <li>Sau tất cả các giao dịch, in ra: <strong>Final account balance: [final_balance]</strong></li>
</ul>
Sử dụng tên hàm, tên tham số, và tên biến mô tả rõ ràng.`
  ]
};

// Session instructions for each session in both English and Korean
//Next Steps: Determine anticipated duration 
let sessionInstructions = {
  session1: {
    en: "Complete each question yourself without using ChatGPT or any other external help.\nAnticipated duration: 30-40 minutes.",
    vi: "Hoàn thành từng câu hỏi một mình, không sử dụng ChatGPT hoặc bất kỳ sự trợ giúp bên ngoài nào khác.\nThời gian dự kiến: 30-40 phút."
  },
  //Added Code: Changed questions to be specific to coding
  session2: {
    en: "Copy the question and directly paste it into ChatGPT.\nCopy the generated response from ChatGPT and paste it into the ChatGPT Version input field.\nIn the Transcribed Version input field, paraphrase the generated response by going through line by line.\nKeep in mind, paraphrasing is rendering the same code in different words without losing the function of the code itself.\nRepeat the above steps for each coding exercise and follow up question in this session.\nAnticipated duration: 30-40 minutes.",
    vi: "Sao chép câu hỏi và dán trực tiếp vào ChatGPT.\nSao chép phản hồi được tạo ra từ ChatGPT và dán vào ô nhập Phiên bản ChatGPT.\nTrong ô nhập Phiên bản Được Sao chép, diễn giải lại phản hồi được tạo ra bằng cách xem qua từng dòng một.\nLưu ý rằng diễn giải lại là viết lại cùng một đoạn mã bằng những từ ngữ khác mà không làm mất chức năng của chính đoạn mã đó.\nLặp lại các bước trên cho mỗi bài tập lập trình và câu hỏi tiếp theo trong phiên này.\nThời gian dự kiến: 30-40 phút."
  },
  session3: {
    en: "Copy the question, switch tabs to ChatGPT, and directly paste the question into ChatGPT.\nCopy the generated response from ChatGPT, switch tabs, and paste it into the the ChatGPT Version input field.\nRetype the response generated by ChatGPT word for word in the Transcribed Version input field.\nRepeat the above steps for each coding exercise and follow up question in this session. Ensure to have your screen view on fullscreen and do not zoom in or out. \nAnticipated duration: 30-40 minutes.",
    vi: "Sao chép câu hỏi, chuyển sang tab ChatGPT, và dán trực tiếp câu hỏi vào ChatGPT.\nSao chép phản hồi được tạo ra từ ChatGPT, chuyển tab, và dán vào ô nhập Phiên bản ChatGPT.\nGõ lại từng chữ phản hồi do ChatGPT tạo ra vào ô nhập Phiên bản Được Sao chép.\nLặp lại các bước trên cho mỗi bài tập lập trình và câu hỏi tiếp theo trong phiên này. Đảm bảo màn hình của bạn ở chế độ toàn màn hình và không phóng to hoặc thu nhỏ.\nThời gian dự kiến: 30-40 phút."
  }
};

// Function to log keystrokes, excluding first input in sessions 2 and 3
// Function to log keystrokes, excluding first input in sessions 2 and 3
function logKeystroke(event, editor = null, element = null) {

  // ✅ 1. Get metadata
  const meta = editor?._meta || element?._meta || {};

  // ✅ 2. Get cursor position
  let line = null;
  let ch = null;

  if (editor && editor.getCursor) {
    const cursor = editor.getCursor();
    line = cursor.line;
    ch = cursor.ch;
  } else if (element && element.selectionStart != null) {
    const text = element.value.substring(0, element.selectionStart);
    const lines = text.split("\n");

    line = lines.length - 1;
    ch = lines[lines.length - 1].length;
  }

  // ✅ 3. Push data
  keystrokes.push({
    s_n: sessionNumber,
    r_t: meta.inputType,
    q_id: meta.questionIndex + 1,
    version: meta.version,

    event_type: "key",

    data: {
      key: event.key,
      code: event.code,
      key_event_phase: event.type,
      repeat: event.repeat,
      line: line,
      ch: ch
    },

    timestamp: Date.now()
  });
}

function logTextareaCursor(e) {
  const el = e.target;
  const meta = el._meta;

  const pos = el.selectionStart;
  const text = el.value;

  const lines = text.substring(0, pos).split("\n");
  const line = lines.length - 1;
  const ch = lines[lines.length - 1].length;

  keystrokes.push({
    s_n: sessionNumber,
    r_t: meta.inputType,
    q_id: meta.questionIndex + 1,
    version: meta.version,

    event_type: "cursor",

    data: {
      line: line,
      ch: ch
    },

    timestamp: Date.now()
  });
}
function logEnvironmentChange(eventType) {

  keystrokes.push({

    s_n: sessionNumber,

    r_t: "environment",
    q_id: null,
    version: null,

    event_type: eventType,

    data: {
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      viewportScale: window.visualViewport
        ? window.visualViewport.scale
        : 1
    },

    timestamp: Date.now()
  });
}

// Function to start the session after user information is captured
function startSession() {
  hideAlert(); // Hide alert message when starting the session
  let container = document.getElementById('container');
  container.style.display = 'block';
  document.querySelector('.introduction').style.display = 'none';
  
  // Hide user info form
  document.getElementById('user-info-form').style.display = 'none';

  let heading = document.querySelector('h1');
  let subHeading = document.createElement('h2');
  subHeading.className = 'center-text'; // Center the subheading
  if (currentSession === 1) {
    subHeading.textContent = language === 'en' ? 'Bonafide Writing' : 'Viết Trực Tiếp';
    renderQuestions(container, session1Questions[language]);
  } else if (currentSession === 2) {
    subHeading.textContent = language === 'en' ? 'Paraphrasing ChatGPT' : 'Diễn Giải Lại ChatGPT';
    renderQuestions(container, session2Questions[language], true); // Pass true to indicate two input fields
  } else if (currentSession === 3) {
    subHeading.textContent = language === 'en' ? 'Retyping ChatGPT' : 'Gõ Lại ChatGPT';
    renderQuestions(container, session3Questions[language], true); // Pass true to indicate two input fields
  }
  heading.after(subHeading);

  let submitButton = document.createElement('button');
submitButton.className = 'btn center-text';
submitButton.textContent = language === 'en' ? 'Submit' : 'Nộp bài';
container.appendChild(submitButton);

submitButton.addEventListener('click', () => {
  let questions;

  if (currentSession === 1) {
    questions = session1Questions[language];
  } else if (currentSession === 2) {
    questions = session2Questions[language];
  } else {
    questions = Object.values(questionsMap);
}

  let twoInputs = currentSession !== 1;

  if (checkAllAnswered(questions, twoInputs)) {
    submitForm();
  } else {
    showAlert(
      language === 'en'
        ? 'Please answer all questions before submitting.'
        : 'Vui lòng trả lời tất cả các câu hỏi trước khi nộp bài.'
    );
  }
});
}

// Added Code: Fully replaced this function to add the code boxes to replace the text area boxes. Overall this is a function to render questions dynamically
function renderQuestions(container, questions, twoInputs = false) {        // 🔥 also reset inputs (VERY important)
  container.innerHTML = "";

  // ===== Instruction Rendering =====
  let instructions = document.createElement('div');
  instructions.className = 'instruction-box';

  let instructionText = '';
  if (currentSession === 1) {
    instructionText = sessionInstructions.session1[language];
  } else if (currentSession === 2) {
    instructionText = sessionInstructions.session2[language];
  } else if (currentSession === 3) {
    instructionText = sessionInstructions.session3[language];
  }

  // Create a paragraph for the instruction heading
  let instructionHeading = document.createElement('p');
  instructionHeading.textContent =
    language === 'en' ? 'Steps to follow:' : 'Các bước cần thực hiện:';
  instructions.appendChild(instructionHeading);

  // Create an ordered list element for the steps
  let instructionList = document.createElement('ol');
  instructionText.split('\n').forEach(line => {
    let listItem = document.createElement('li');
    listItem.textContent = line.trim();
    instructionList.appendChild(listItem);
  });

  instructions.appendChild(instructionList);
  container.appendChild(instructions);
  // ===== End of Instruction Rendering =====


  // ===== Question Rendering =====
  questions.forEach((q, i) => {
    questionsMap[i + 1] = q;

    const questionDiv = document.createElement("div");
    questionDiv.className = "question-block";

    const questionLabel = document.createElement("div");
    questionLabel.className = "question-text";
    questionLabel.innerHTML = `<strong>${i + 1}.</strong> ${q}`;
    questionDiv.appendChild(questionLabel);

    const wordCountDiv = document.createElement("div");
    wordCountDiv.className = "word-count";
    questionDiv.appendChild(wordCountDiv);

    if (twoInputs) {
      // Left input column
      const leftDiv = document.createElement("div");
      leftDiv.className = "input-column left";
      const label1 = document.createElement("label");
      label1.textContent = language === "en" ? "ChatGPT Version" : "Phiên bản ChatGPT";
      leftDiv.appendChild(label1);

      // ---- Python CodeMirror Editor #1 ----
      let textarea1 = document.createElement("textarea");
      leftDiv.appendChild(textarea1);

      let editor1 = CodeMirror.fromTextArea(textarea1, {
        lineNumbers: true,
        mode: "python",
        theme: "default",
        indentUnit: 4,
        smartIndent: true,
        indentWithTabs: false,
        extraKeys: {
        Tab: function(cm) {
          cm.replaceSelection("    ");
        },
        Backspace: function(cm) {
          let cursor = cm.getCursor();
          let line = cm.getLine(cursor.line);

          if (cursor.ch >= 4 && line.slice(cursor.ch - 4, cursor.ch) === "    ") {
            cm.replaceRange("", {line: cursor.line, ch: cursor.ch - 4}, cursor);
          } else {
            cm.execCommand("delCharBefore");
          }
        }
}
});
      editor1._meta = {
        inputType: "code",
        version: 1,
        questionIndex: i,
      };
      //questions[i + 1] = q
      editor1._lastMouseLog = 0;

      ensureCodeMirrorFocus(editor1);

      const wrapper1 = editor1.getWrapperElement();

      //Added Code: fully added both editor1on functions
        editor1.on('change', () => {
          updateWordCountEditor(editor1, wordCountDiv);
        });
        editor1.on('keydown', (cm, e) => {
          try { logKeystroke(e, cm); } catch (err) {}
        });

        editor1.on('keyup', (cm, e) => {
          try { logKeystroke(e, cm); } catch (err) {}
        });
        editor1.on("cursorActivity", (cm) => {
          const meta = editor1._meta;
          const cursor = cm.getCursor();

          keystrokes.push({
            s_n: sessionNumber,
            r_t: meta.inputType,
            q_id: meta.questionIndex + 1,
            version: meta.version,

            event_type: "cursor",

            data: {
              line: cursor.line,
              ch: cursor.ch
            },

            timestamp: Date.now()
          });
        });
      // --------- Run button & output ---------hello 
const runBtn1 = document.createElement('button');
runBtn1.textContent = language === "en" ? "Run" : "Chạy";

const stopBtn1 = document.createElement("button");
stopBtn1.textContent = language === "en" ? "Stop/Clear" : "Dừng/Xóa";

const output1 = document.createElement("pre");
output1.className = "outputBox";

leftDiv.appendChild(runBtn1);
leftDiv.appendChild(stopBtn1);
leftDiv.appendChild(output1);

let currentRunId1 = null;

runBtn1.addEventListener("click", () => {
  let code = editor1.getValue().trim();

  // Convert all tabs to 4 spaces
  code = code.replace(/\t/g, "    ");

  if (!workerReady) {
    output1.textContent = language === "en" ? "Python still loading... Press run button again." : "Python vẫn đang tải... Nhấn nút Chạy một lần nữa.";
    return;
  }

  const runId = Date.now() + Math.random();
  currentRunId1 = runId;

  output1.textContent = language === "en" ? "Running..." : "Đang chạy...";

  pendingRuns[runId] = {
    outputElement: output1
  };

  pyWorker.postMessage({
    type: "run",
    code: code,
    id: runId
  });
});

stopBtn1.addEventListener("click", () => {
  if (pyWorker) {
    pyWorker.terminate();
  }

  setupWorker();

  output1.textContent = language === "en" ? "\n[Execution stopped]\n" : "\n[Đã dừng thực thi]\n";
});
      inputs.push({ 
        question: q, 
        questionIndex: i,
        element: editor1, 
        type: "code", 
        version: 1 
      });

      // Right input column
      const rightDiv = document.createElement("div");
      rightDiv.className = "input-column right";
      const label2 = document.createElement("label");
      label2.textContent = language === "en" ? "Transcribed Version" : "Phiên bản Được Sao chép";
      rightDiv.appendChild(label2);

      // ---- Python CodeMirror Editor #2 ----
      let textarea2 = document.createElement("textarea");
      rightDiv.appendChild(textarea2);

      let editor2 = CodeMirror.fromTextArea(textarea2, {
        lineNumbers: true,
        mode: "python",
        theme: "default",
        indentUnit: 4,
        smartIndent: true,
        indentWithTabs: false,
        extraKeys: {
        Tab: function(cm) {
          cm.replaceSelection("    ");
        },
        Backspace: function(cm) {
          let cursor = cm.getCursor();
          let line = cm.getLine(cursor.line);

          if (cursor.ch >= 4 && line.slice(cursor.ch - 4, cursor.ch) === "    ") {
            cm.replaceRange("", {line: cursor.line, ch: cursor.ch - 4}, cursor);
          } else {
            cm.execCommand("delCharBefore");
          }
        }
      }
});
editor2._meta = {
  inputType: "code",
  version: 2,
  questionIndex: i,
};
//questions[i + 1] = q;
editor2._lastMouseLog = 0;
      
      ensureCodeMirrorFocus(editor2);
      editor2.on("cursorActivity", (cm) => {
        const meta = editor2._meta;
        const cursor = cm.getCursor();

        keystrokes.push({
          s_n: sessionNumber,
          r_t: meta.inputType,
          q_id: meta.questionIndex + 1,
          version: meta.version,

          event_type: "cursor",

          data: {
            line: cursor.line,
            ch: cursor.ch
          },

          timestamp: Date.now()
        });
      });
      // 🔒 Disable copy / paste / cut (single editor)
editor2.on("beforeChange", (cm, change) => {
  if (change.origin === "paste") {
    change.cancel();
  }
});

const wrapper2 = editor2.getWrapperElement();
wrapper2.addEventListener("paste", e => e.preventDefault());
wrapper2.addEventListener("copy",  e => e.preventDefault());
wrapper2.addEventListener("cut",   e => e.preventDefault());
      //Added Code: Fully added editor 2 on
      editor2.on('change', () => {
        updateWordCountEditor(editor2, wordCountDiv);
      });
      editor2.on('keydown', (cm, e) => {
          try { logKeystroke(e, cm); } catch (err) {}
        });

      editor2.on('keyup', (cm, e) => {
          try { logKeystroke(e, cm); } catch (err) {}
        });
    const runBtn2 = document.createElement("button");
runBtn2.textContent = language === "en" ? "Run" : "Chạy";

const stopBtn2 = document.createElement("button");
stopBtn2.textContent = language === "en" ? "Stop/Clear" : "Dừng/Xóa";

const output2 = document.createElement("pre");
output2.className = "outputBox";

rightDiv.appendChild(runBtn2);
rightDiv.appendChild(stopBtn2);
rightDiv.appendChild(output2);

let currentRunId2 = null;

runBtn2.addEventListener("click", () => {
  let code = editor2.getValue().trim();

  // Convert all tabs to 4 spaces
  code = code.replace(/\t/g, "    ");

  if (!workerReady) {
    output2.textContent = language === "en" ? "Python still loading... Press run button again." : "Python vẫn đang tải... Nhấn nút Chạy một lần nữa.";
    return;
  }

  const runId = Date.now() + Math.random();
  currentRunId2 = runId;

  output2.textContent = language === "en" ? "Running..." : "Đang chạy...";

  pendingRuns[runId] = {
    outputElement: output2
  };

  pyWorker.postMessage({
    type: "run",
    code: code,
    id: runId
  });
});

stopBtn2.addEventListener("click", () => {
  if (pyWorker) {
    pyWorker.terminate();
  }

  setupWorker();

  output2.textContent = language === "en" ? "\n[Execution stopped]\n" : "\n[Đã dừng thực thi]\n";
});

     inputs.push({ 
      question: q, 
      questionIndex: i,
      element: editor2, 
      type: "code", 
      version: 2 
    });

      const dualDiv = document.createElement("div");
      dualDiv.className = "dual-input";
      dualDiv.appendChild(leftDiv);
      dualDiv.appendChild(rightDiv);
      questionDiv.appendChild(dualDiv);
} else {
  // ---- Single Python Editor ----
  let textarea = document.createElement("textarea");
  questionDiv.appendChild(textarea);

  let editor = CodeMirror.fromTextArea(textarea, {
    lineNumbers: true,
    mode: "python",
    theme: "default",
    indentUnit: 4,
    smartIndent: true,
  });
  editor._meta = {
    inputType: "code",
    version: 1,
    questionIndex: i,
  };
  //questions[i + 1] = q;
  editor._lastMouseLog = 0;
ensureCodeMirrorFocus(editor);
editor.on("cursorActivity", (cm) => {
  const meta = editor._meta;
  const cursor = cm.getCursor();

  keystrokes.push({
    s_n: sessionNumber,
    r_t: meta.inputType,
    q_id: meta.questionIndex + 1,
    version: meta.version,

    event_type: "cursor",

    data: {
      line: cursor.line,
      ch: cursor.ch
    },

    timestamp: Date.now()
  });
});

  // 🔥 Add live word count
  editor.on("change", () => {
    updateWordCountEditor(editor, wordCountDiv);
  });

  // 🔥 Add keystroke logging for Session 1
  editor.on('keydown', (cm, e) => {
    try { logKeystroke(e, cm); } catch (err) {}
  });

  editor.on('keyup', (cm, e) => {
    try { logKeystroke(e, cm); } catch (err) {}
  });

  // ---- Run button + output ----
  const runBtn = document.createElement("button");
runBtn.textContent = language === "en" ? "Run" : "Chạy";

const stopBtn = document.createElement("button");
stopBtn.textContent = language === "en" ? "Stop/Clear" : "Dừng/Xóa";

const outputSingle = document.createElement("pre");
outputSingle.className = "outputBox";

questionDiv.appendChild(runBtn);
questionDiv.appendChild(stopBtn);
questionDiv.appendChild(outputSingle);

let currentRunId = null;

runBtn.addEventListener("click", () => {
  let code = editor.getValue().trim();

  // Convert all tabs to 4 spaces
  code = code.replace(/\t/g, "    ");
  if (!workerReady) {
    outputSingle.textContent = language === "en" ? "Python still loading... Press run button again." : "Python vẫn đang tải... Nhấn nút Chạy một lần nữa.";
    return;
  }

  const runId = Date.now() + Math.random();
  currentRunId = runId;

  outputSingle.textContent = language === "en" ? "Running..." : "Đang chạy...";

  pendingRuns[runId] = {
    outputElement: outputSingle
  };

  pyWorker.postMessage({
    type: "run",
    code: code,
    id: runId
  });
});

stopBtn.addEventListener("click", () => {
  if (pyWorker) {
    pyWorker.terminate();
  }

  setupWorker();

  outputSingle.textContent = language === "en" ? "\n[Execution stopped]\n" : "\n[Đã dừng thực thi]\n";
});

  inputs.push({ 
    question: q, 
    questionIndex: i,
    element: editor, 
    type: "code", 
    version: 1 
  });
} 
// ===============================
// Explanation section (TEXT INPUT) - NOW TWO VERSIONS
// ===============================
const explanationLabel = document.createElement("div");
explanationLabel.className = "explanation-label";
explanationLabel.textContent =
  `For Prompt ${i + 1}, describe the overall goal of the code and the key lines that achieve it. Include exact line numbers based strictly on the displayed code snippet provided. Line numbers match the code exactly as shown (starting at 1), with each visible line corresponding to one number, even if the line is blank or a comment. Do NOT retype, restate, or include any code. Your response must be 15–100 words.`;
questionDiv.appendChild(explanationLabel);

// --- Explanation Version 1 (new, above) ---
const expV1Label = document.createElement("label");
expV1Label.textContent = language === "en" ? "ChatGPT Version" : "Phiên bản ChatGPT";
questionDiv.appendChild(expV1Label);

const explanationBoxV1 = document.createElement("textarea");
explanationBoxV1.className = "explanation-box";
explanationBoxV1.rows = 6;
questionDiv.appendChild(explanationBoxV1);

explanationBoxV1._meta = {
  inputType: "explanation",
  version: 1,
  questionIndex: i,
};
//questions[i + 1] = q;
explanationBoxV1._lastMouseLog = 0;

explanationBoxV1.addEventListener("keydown", (e) => logKeystroke(e, null, explanationBoxV1));
explanationBoxV1.addEventListener("keyup", (e) => logKeystroke(e, null, explanationBoxV1));
explanationBoxV1.addEventListener("click", logTextareaCursor);

explanationBoxV1.addEventListener("mousemove", (e) => {
  const now = Date.now();

  if (now - explanationBoxV1._lastMouseLog > 100) {
    explanationBoxV1._lastMouseLog = now;

    const meta = explanationBoxV1._meta;

    keystrokes.push({
      s_n: sessionNumber,
      r_t: meta.inputType,
      q_id: meta.questionIndex + 1,
      version: meta.version,

      event_type: "mouse",

      data: {
        x: e.clientX,
        y: e.clientY
      },

      timestamp: now
    });
  }
});

inputs.push({
  question: q,
  questionIndex: i,
  element: explanationBoxV1,
  type: "explanation",
  version: 1
});

// --- Explanation Version 2 (old one, now labeled) ---

const expV2Label = document.createElement("label");
expV2Label.textContent = language === "en" ? "Transcribed Version" : "Phiên bản Được Sao chép";
questionDiv.appendChild(expV2Label);

const explanationBoxV2 = document.createElement("textarea");
explanationBoxV2.className = "explanation-box";
explanationBoxV2.rows = 6;
questionDiv.appendChild(explanationBoxV2);
explanationBoxV2.addEventListener("paste", (e) => e.preventDefault());
explanationBoxV2.addEventListener("copy",  (e) => e.preventDefault());
explanationBoxV2.addEventListener("cut",   (e) => e.preventDefault());

explanationBoxV2._meta = {
  inputType: "explanation",
  version: 2,
  questionIndex: i,
};
//questions[i + 1] = q;
explanationBoxV2._lastMouseLog = 0;

explanationBoxV2.addEventListener("keydown", (e) => logKeystroke(e, null, explanationBoxV2));
explanationBoxV2.addEventListener("keyup", (e) => logKeystroke(e, null, explanationBoxV2));
explanationBoxV2.addEventListener("click", logTextareaCursor);

explanationBoxV2.addEventListener("mousemove", (e) => {
  const now = Date.now();

  if (now - explanationBoxV2._lastMouseLog > 100) {
    explanationBoxV2._lastMouseLog = now;

    const meta = explanationBoxV2._meta;

    keystrokes.push({
      s_n: sessionNumber,
      r_t: meta.inputType,
      q_id: meta.questionIndex + 1,
      version: meta.version,

      event_type: "mouse",

      data: {
        x: e.clientX,
        y: e.clientY
      },

      timestamp: now
    });
  }
});

inputs.push({
  question: q,
  questionIndex: i,
  element: explanationBoxV2,
  type: "explanation",
  version: 2
});

// ✅ THIS is what makes the question actually show up:
container.appendChild(questionDiv);

}); // close questions.forEach

return inputs;
} // close renderQuestions


// Function to update word count display
function updateWordCount(input, wordCountDiv) {
  //Added Code: changed value to getValue()
  let wordCount = input.getValue().trim().split(/\s+/).filter(word => word.length > 0).length;
  wordCountDiv.textContent = language === 'en' ? `Word count: ${wordCount}` : `Số từ: ${wordCount}`;
}

//Added Code: Make live word count still update 
function updateWordCountEditor(editor, wordCountDiv) {
  let text = editor.getValue();
  let wordCount = text.trim().split(/\s+/).filter(word => word.length > 0).length;
  wordCountDiv.textContent =
    language === 'en'? `Word count: ${wordCount}`
      : `Số từ: ${wordCount}`;
}

//Adding comment
// Function to check if all questions are answered
function checkAllAnswered(questions, twoInputs = false) {
  return questions.every((q, i) => {

    const relatedInputs = inputs.filter(inp =>
      inp.questionIndex === i
    );

    // 🔥 Expectation check (prevents ghost/extra question bugs)
    const expectedCount = twoInputs ? 4 : 2;

    if (relatedInputs.length !== expectedCount) {
      console.warn("Wrong number of inputs for question", i, relatedInputs);
      return false;
    }

    return relatedInputs.every(input => {
      if (input.type === "explanation") {
        return input.element.value.trim() !== "";
      }
      return input.element.getValue().trim() !== "";
    });
  });
}

// Function to create download link
function createDownloadLink(blob, filename) {
  let url = URL.createObjectURL(blob);
  let link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Function to create a download button
function createDownloadButton(blob, filename, buttonText) {
  let url = URL.createObjectURL(blob);
  let button = document.createElement('button');
  button.className = 'btn center-text';
  button.textContent = buttonText;
  button.addEventListener('click', () => {
    let link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  });
  return button;
}
function getInput(qIndex, type, version) {
  return inputs.find(inp =>
    inp.type === type &&
    inp.version === version &&
    inp.element._meta.questionIndex === qIndex
  );
}
// Function to submit form data
function submitForm() {
  console.log(inputs);
  //console.log("CURRENT SESSION:", currentSession);- check to see it was session 3
  const session1ResponseStartIndex = 0;
  const session2ResponseStartIndex = session1Questions[language].length;
  const session3ResponseStartIndex = session1Questions[language].length + session2Questions[language].length * 2;
//Added Code: Changed every value to getValue()
  if (checkAllAnswered(Object.values(questionsMap), true)) {
    let responses;

if (currentSession === 1) {
  responses = session1Questions[language].map((q, i) => ({
    session: 1,
    question: q,
    code: inputs[i * 2].element.getValue(),
    explanation: inputs[i * 2 + 1].element.value,
    codeWordCount: getWordCount(inputs[i * 2].element.getValue()),
    explanationWordCount: getWordCount(inputs[i * 2 + 1].element.value)
  }));
}

if (currentSession === 2) {
  responses = session2Questions[language].map((q, i) => ({
  session: sessionNumber,
  question: q,
  q_id: i + 1,
  code_version_1: inputs[i * 4].element.getValue(),
  code_version_2: inputs[i * 4 + 1].element.getValue(),
  explanation_version_1: inputs[i * 4 + 2].element.value,
  explanation_version_2: inputs[i * 4 + 3].element.value
}));
}

if (currentSession === 3) {

  const totalQuestions = Object.keys(questionsMap).length;

  responses = Array.from({ length: totalQuestions }, (_, i) => {
  const q = questionsMap[i + 1];

  const code1 = inputs.find(inp =>
    inp.questionIndex === i &&
    inp.type === "code" &&
    inp.version === 1
  );

  const code2 = inputs.find(inp =>
    inp.questionIndex === i &&
    inp.type === "code" &&
    inp.version === 2
  );

  const exp1 = inputs.find(inp =>
    inp.questionIndex === i &&
    inp.type === "explanation" &&
    inp.version === 1
  );

  const exp2 = inputs.find(inp =>
    inp.questionIndex === i &&
    inp.type === "explanation" &&
    inp.version === 2
  );

    console.log("Checking inputs for question", i, { code1, code2, exp1, exp2 });

    return {
      session: sessionNumber,
      question: q,
      q_id: i + 1,
      chatgptAnswer: code1?.element.getValue() || "",
      retype: code2?.element.getValue() || "",
      explanation_version_1: exp1?.element.value || "",
      explanation_version_2: exp2?.element.value || ""
    };
  });
}
    let responseData = {
      responses: responses,
      questions: questionsMap
    };

    let keystrokeData = {
      keystrokes: keystrokes,
      questions: questionsMap
    };

    // Capture user information
    let userInfoData = {
      gender: document.querySelector('input[name="gender"]:checked').value,
      age: document.getElementById('age').value,
      handedness: document.querySelector('input[name="handedness"]:checked').value,

      // ✅ Screen / viewport data (ADDED)
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      devicePixelRatio: window.devicePixelRatio,
      viewportScale: window.visualViewport
        ? window.visualViewport.scale
        : 1
    };

    // Convert data to JSON format
    let responseJsonData = JSON.stringify(responseData, null, 2);
    let keystrokeJsonData = JSON.stringify(keystrokeData, null, 2);
    let userInfoJsonData = JSON.stringify(userInfoData, null, 2);

    // Create Blobs containing the JSON data
    let responseBlob = new Blob([responseJsonData], { type: 'application/json' });
    let keystrokeBlob = new Blob([keystrokeJsonData], { type: 'application/json' });
    let userInfoBlob = new Blob([userInfoJsonData], { type: 'application/json' });

    // Create URLs to the Blobs
    let responseUrl = URL.createObjectURL(responseBlob);
    let keystrokeUrl = URL.createObjectURL(keystrokeBlob);
    let userInfoUrl = URL.createObjectURL(userInfoBlob);

    // Create link elements to trigger the downloads
    createDownloadLink(responseBlob, 's2_responses.json');
    createDownloadLink(keystrokeBlob, 's2_keystrokes.json');
    createDownloadLink(userInfoBlob, 's2_user_info.json');

    // Show thank you message with buttons to manually download files if needed
    showThankYouMessage(responseBlob, keystrokeBlob, userInfoBlob);

  } else {
    showAlert(language === 'en' ? 'Please complete all questions in the current session.' : 'Vui lòng hoàn thành tất cả các câu hỏi trong phiên hiện tại.');
  }
}

// Function to calculate the word count
function getWordCount(text) {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

// Function to show thank you message
function showThankYouMessage(responseBlob, keystrokeBlob, userInfoBlob) {
  let container = document.getElementById('container');
  container.innerHTML = language === 'en' ? '<h2>Thank you for your participation!</h2>' : '<h2>Cảm ơn bạn đã tham gia!</h2>';
  container.innerHTML += language === 'en' ? '<p>Please email the following JSON files to mtcd001@bucknell.edu</p>' : '<p>Vui lòng gửi email các tệp JSON sau đến mtcd001@bucknell.edu</p>';

  let list = document.createElement('ul');
  list.innerHTML = `
    <li>s2_responses.json</li>
    <li>s2_keystrokes.json</li>
    <li>s2_user_info.json</li>
  `;
  container.appendChild(list);

  // Add buttons to download the files manually
  let buttonContainer = document.createElement('div');
  buttonContainer.className = 'button-container';

  buttonContainer.appendChild(createDownloadButton(responseBlob, 's2_responses.json', language === 'en' ? 'Download Responses' : 'Tải xuống Câu trả lời'));
  buttonContainer.appendChild(createDownloadButton(keystrokeBlob, 's2_keystrokes.json', language === 'en' ? 'Download Keystrokes' : 'Tải xuống Dữ liệu Gõ phím'));
  buttonContainer.appendChild(createDownloadButton(userInfoBlob, 's2_user_info.json', language === 'en' ? 'Download Demographics' : 'Tải xuống Thông tin Cá nhân'));

  container.appendChild(buttonContainer);

  // Add visual feedback
  let visualFeedback = document.createElement('div');
  visualFeedback.className = 'feedback';
  visualFeedback.textContent = language === 'en' ? 'Your responses have been recorded successfully.' : 'Câu trả lời của bạn đã được ghi lại thành công.';
  container.appendChild(visualFeedback);
}

// Function to show alert message
function showAlert(message) {
  let alertDiv = document.querySelector('.alert');

  if (!alertDiv) {
    alertDiv = document.createElement('div');
    alertDiv.className = 'alert';
    document.querySelector('.container').appendChild(alertDiv);
  }

  alertDiv.textContent = message;
  alertDiv.style.display = 'block';
  alertDiv.style.opacity = '1';

  // Clear previous timers
  if (alertDiv._fadeTimeout) clearTimeout(alertDiv._fadeTimeout);
  if (alertDiv._hideTimeout) clearTimeout(alertDiv._hideTimeout);

  // Fade
  alertDiv._fadeTimeout = setTimeout(() => {
    alertDiv.style.opacity = '0';
  }, 2500);

  // Hide
  alertDiv._hideTimeout = setTimeout(() => {
    alertDiv.style.display = 'none';
  }, 3000);
}

// Function to hide alert message
function hideAlert() {
  let alertDiv = document.querySelector('.alert');
  if (alertDiv) {
    alertDiv.style.display = 'none';
  }
}

// Function to hide the language selection dropdown
function hideLanguageSelection() {
  document.getElementById('language-selection').style.display = 'none';
}

// Event listener for the "Participate" button to include hiding the language selection
// Because script.js loads at the end of body in index.html, the element should exist; still attach safely on DOMContentLoaded
function attachParticipateHandler() {
  const participateBtn = document.getElementById('participateButton');
  if (!participateBtn) return;
  participateBtn.addEventListener('click', function() {
    hideLanguageSelection();
    document.getElementById('introduction').style.display = 'none';
    document.getElementById('user-info-form').style.display = 'block';
  });
}

// Event listener when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  setupWorker(); 
  attachParticipateHandler();

  const userInfoForm = document.getElementById('userInfoForm');
  if (userInfoForm) {
    userInfoForm.addEventListener('submit', function(event) {
      event.preventDefault(); // Prevent form submission
      validateUserInfoForm();
    });
  }

  // Initialize input listeners for each input field using event delegation
  initializeEventListeners();
  window.addEventListener("resize", () => {

    const currentScale = window.visualViewport
      ? window.visualViewport.scale
      : 1;

    if (
      window.innerWidth !== lastViewportWidth ||
      window.innerHeight !== lastViewportHeight ||
      window.devicePixelRatio !== lastDevicePixelRatio ||
      currentScale !== lastViewportScale
    ) {

      lastViewportWidth = window.innerWidth;
      lastViewportHeight = window.innerHeight;
      lastDevicePixelRatio = window.devicePixelRatio;
      lastViewportScale = currentScale;

      logEnvironmentChange("environment_change");
    }
  });
  if (window.visualViewport) {

  window.visualViewport.addEventListener("resize", () => {

    const currentScale = window.visualViewport.scale;

    if (currentScale !== lastViewportScale) {
      lastViewportWidth = window.innerWidth;
      lastViewportHeight = window.innerHeight;
      lastDevicePixelRatio = window.devicePixelRatio;
      lastViewportScale = currentScale;

      logEnvironmentChange("environment_change");
    }
  });
}
});

// Function to validate user information form
function validateUserInfoForm() {
  let gender = document.querySelector('input[name="gender"]:checked');
  let age = document.getElementById('age').value.trim();
  let handedness = document.querySelector('input[name="handedness"]:checked');
  let errorMessage = '';
  
  if (!gender) {
    errorMessage += language === 'en' ? 'Gender is required. ' : 'Vui lòng chọn giới tính. ';
  }

  if (!age) {
    errorMessage += language === 'en' ? 'Age is required. ' : 'Vui lòng nhập tuổi. ';
  } else if (!/^\d+$/.test(age) || parseInt(age) < 5 || parseInt(age) > 80) {
    errorMessage += language === 'en' ? 'Please enter a valid age between 5 and 80. ' : 'Vui lòng nhập độ tuổi hợp lệ từ 5 đến 80. ';
  }

  if (!handedness) {
    errorMessage += language === 'en' ? 'Handedness is required. ' : 'Vui lòng chọn tay thuận. ';
  }

  if (errorMessage) {
    displayPopupError(errorMessage);
  } else {
    hidePopupError();
    startSession(); // Proceed to the first session of questions
  }
}

// Function to display popup error message
function displayPopupError(message) {
  let errorPopup = document.getElementById('error-popup');
  if (!errorPopup) {
    errorPopup = document.createElement('div');
    errorPopup.id = 'error-popup';
    errorPopup.className = 'error-popup';
    document.body.appendChild(errorPopup);
  }
  errorPopup.textContent = message;
  errorPopup.style.display = 'block';
}

// Function to hide popup error message
function hidePopupError() {
  let errorPopup = document.getElementById('error-popup');
  if (errorPopup) {
    errorPopup.style.display = 'none';
  }
}

// Function to set language and translate content
function setLanguage(lang) {
  language = lang;
  translateContent(lang);
  document.getElementById('language-selection').style.display = 'none'; // Hide language selection after initial choice
}

// Function to translate content based on selected language
function translateContent(lang) {
  const titleEl = document.getElementById('title');
  if (titleEl) titleEl.textContent = lang === 'en' ? 'Keystroke Dynamics Research' : 'Nghiên cứu Động lực Gõ phím';

  // Translate introduction paragraphs
  const introText = document.getElementById('introduction-text');
  if (introText) introText.textContent = lang === 'en' ?
    'Traditional plagiarism detection tools, which primarily rely on direct comparisons between a user’s input and existing sources, often struggle to identify more sophisticated forms of cheating, such as extensive paraphrasing or the use of external assistance, including generative AI or other individuals.' :
    'Các công cụ phát hiện đạo văn truyền thống, vốn chủ yếu dựa vào việc so sánh trực tiếp giữa nội dung của người dùng và các nguồn có sẵn, thường gặp khó khăn trong việc phát hiện các hình thức gian lận tinh vi hơn, chẳng hạn như diễn giải lại trên diện rộng hoặc sử dụng sự trợ giúp từ bên ngoài, bao gồm AI tạo sinh hoặc người khác.';

  const objectiveText = document.getElementById('objective-text');
  if (objectiveText) objectiveText.textContent = lang === 'en' ?
    'Thus, this study aims to address academic dishonesty in coding by analyzing typing patterns and examining the differences in typing dynamics when individuals code and code trace compared to when they refer to or copy responses from ChatGPT. These differences are characterized by variations in thinking time, typing speed, and the frequency of editing actions during the programming and code tracing process.' :
    'Do đó, nghiên cứu này nhằm giải quyết vấn đề gian lận học thuật trong lập trình bằng cách phân tích các mẫu hình gõ phím và xem xét sự khác biệt trong động lực học gõ phím khi người tham gia tự viết mã và truy vết mã so với khi họ tham khảo hoặc sao chép câu trả lời từ ChatGPT. Những khác biệt này được thể hiện qua sự biến đổi về thời gian suy nghĩ, tốc độ gõ phím, và tần suất các thao tác chỉnh sửa trong quá trình lập trình và truy vết mã.';

  // Translate data collection process
  const dataCollProcess = document.getElementById('data-collection-process');
  if (dataCollProcess) dataCollProcess.textContent = lang === 'en' ?
    'Data Collection Process:' :
    'Quy trình Thu thập Dữ liệu:';
  const dataCollDesc = document.getElementById('data-collection-description');
  if (dataCollDesc) dataCollDesc.textContent = lang === 'en' ?
    'There are four different sessions for collecting data. In each session, participants will respond to six Python coding exercises, which are designed to invoke various cognitive load levels.' :
    'Có bốn phiên khác nhau để thu thập dữ liệu. Trong mỗi phiên, người tham gia sẽ trả lời sáu bài tập lập trình Python, được thiết kế để tạo ra các mức độ tải nhận thức khác nhau.';

  const sessionNumberEl = document.getElementById('session-number');
  if (sessionNumberEl) sessionNumberEl.textContent = lang === 'en' ?
    'You are currently on Retyping ChatGPT Session.' :
    'Bạn hiện đang ở Phiên Gõ lại ChatGPT.';

  // Translate evaluation criteria
  const evalCrit = document.getElementById('evaluation-criteria');
  if (evalCrit) evalCrit.textContent = lang === 'en' ?
    'Evaluation Criteria:' :
    'Tiêu chí Đánh giá:';
  const evalDesc = document.getElementById('evaluation-description');
  if (evalDesc) evalDesc.textContent = lang === 'en' ?
    'Upon submission, participant responses will be evaluated based on several criteria:' :
    'Sau khi nộp bài, phản hồi của người tham gia sẽ được đánh giá dựa trên một số tiêu chí sau:';
  const gram = document.getElementById('grammatical-accuracy');
  if (gram) gram.textContent = lang === 'en' ? 'Execution and Correctness' : 'Thực thi và Tính chính xác';
  const rel = document.getElementById('relevance');
  if (rel) rel.textContent = lang === 'en' ? 'Structure and Alignment' : 'Cấu trúc và Sự liên kết';
  const len = document.getElementById('length');
  if (len) len.textContent = lang === 'en' ? 'Explanation Quality' : 'Chất lượng Giải thích';

  // Translate violation note
  const violationNote = document.getElementById('violation-note');
  if (violationNote) {
    violationNote.textContent = lang === 'en' ?
      'Significant violations of the above could result in a reduced amount of payment for participating in this data collection.' :
      'Vi phạm nghiêm trọng các tiêu chí trên có thể dẫn đến việc giảm khoản thù lao khi tham gia thu thập dữ liệu này.';
  }

  const participateBtn = document.getElementById('participateButton');
  if (participateBtn) participateBtn.textContent = lang === 'en' ? 'Participate' : 'Tham gia';
  const userInfoTitle = document.getElementById('user-info-title');
  if (userInfoTitle) userInfoTitle.textContent = lang === 'en' ? 'Please provide your information to proceed:' : 'Vui lòng cung cấp thông tin của bạn để tiếp tục:';
  const genderLabel = document.getElementById('gender-label');
  if (genderLabel) genderLabel.innerHTML = lang === 'en' ? 'Gender:<span class="required">*</span>' : 'Giới tính:<span class="required">*</span>';
  const maleLabel = document.getElementById('male-label');
  if (maleLabel) maleLabel.textContent = lang === 'en' ? 'Male' : 'Nam';
  const femaleLabel = document.getElementById('female-label');
  if (femaleLabel) femaleLabel.textContent = lang === 'en' ? 'Female' : 'Nữ';
  const otherLabel = document.getElementById('other-label');
  if (otherLabel) otherLabel.textContent = lang === 'en' ? 'Other' : 'Khác';
  const ageLabel = document.getElementById('age-label');
  if (ageLabel) ageLabel.innerHTML = lang === 'en' ? 'Age:<span class="required">*</span>' : 'Tuổi:<span class="required">*</span>';
  const handednessLabel = document.getElementById('handedness-label');
  if (handednessLabel) handednessLabel.innerHTML = lang === 'en' ? 'Handedness:<span class="required">*</span>' : 'Tay thuận:<span class="required">*</span>';
  const rightLabel = document.getElementById('right-handed-label');
  if (rightLabel) rightLabel.textContent = lang === 'en' ? 'Right-handed' : 'Thuận tay phải';
  const leftLabel = document.getElementById('left-handed-label');
  if (leftLabel) leftLabel.textContent = lang === 'en' ? 'Left-handed' : 'Thuận tay trái';
  const proceedBtn = document.getElementById('proceed-button');
  if (proceedBtn) proceedBtn.textContent = lang === 'en' ? 'Proceed to Questions' : 'Tiếp tục đến Câu hỏi';
  const errMsg = document.getElementById('error-message');
  if (errMsg) errMsg.textContent = ''; // Clear the error message when changing the language
}


// Function to initialize event listeners for input fields using event delegation
function initializeEventListeners() {
  // Attach event listeners to the document
  document.addEventListener('keydown', handleEvent);
  document.addEventListener('keyup', handleEvent);
  document.addEventListener('input', handleEvent);
}

// Event handler function for delegated events
function handleEvent(event) {
  // Check if the event target is an input field with the class 'input'
  if (event.target.classList && event.target.classList.contains('input')) {
    // Call the appropriate function based on the event type
    if (event.type === 'keydown' || event.type === 'keyup') {
      logKeystroke(event);
    } else if (event.type === 'input') {
      // Update word count if the event is 'input'
      let wordCountDiv = event.target.nextElementSibling;
      if (wordCountDiv && wordCountDiv.classList.contains('word-count')) {
        updateWordCount(event.target, wordCountDiv);
      }
    }
  }
}