document.addEventListener('DOMContentLoaded', () => {
    const calculator = document.getElementById('calculator');
    const modeToggle = document.getElementById('modeToggle');
    const stdLabel = document.querySelector('.standard-label');
    const sciLabel = document.querySelector('.scientific-label');
    
    const displayHistory = document.getElementById('history');
    const displayCurrent = document.getElementById('current');
    
    let currentInput = '';
    let isCalculated = false;

    // --- Mode Toggle Logic ---
    modeToggle.addEventListener('change', () => {
        if (modeToggle.checked) {
            calculator.classList.add('scientific-mode');
            sciLabel.classList.add('active');
            stdLabel.classList.remove('active');
        } else {
            calculator.classList.remove('scientific-mode');
            stdLabel.classList.add('active');
            sciLabel.classList.remove('active');
        }
    });

    // --- Calculator Logic ---
    const buttons = document.querySelectorAll('.btn');

    function updateDisplay(value) {
        // Prevent display from getting empty entirely if it's not history
        if (value === '') {
            displayCurrent.innerText = '0';
        } else {
            displayCurrent.innerText = value;
        }
        // Scroll to the end
        displayCurrent.scrollLeft = displayCurrent.scrollWidth;
    }

    function appendInput(val) {
        if (isCalculated && !isOperator(val) && val !== '^') {
            currentInput = val;
            isCalculated = false;
        } else {
            if (isCalculated) isCalculated = false;
            
            // Prevent multiple leading zeros
            if (currentInput === '0' && val !== '.') {
                currentInput = val;
            } else {
                currentInput += val;
            }
        }
        updateDisplay(currentInput);
    }

    function isOperator(char) {
        return ['+', '-', '*', '/', '%'].includes(char);
    }

    function clearAll() {
        currentInput = '';
        displayHistory.innerText = '';
        updateDisplay('0');
        isCalculated = false;
    }

    function deleteLast() {
        if (isCalculated) {
            displayHistory.innerText = '';
            isCalculated = false;
        }
        currentInput = currentInput.toString().slice(0, -1);
        updateDisplay(currentInput);
    }

    function calculate() {
        if (!currentInput) return;
        
        try {
            // Display the exact input in history
            displayHistory.innerText = currentInput + ' =';
            
            // Pre-process for math.js (if any custom mappings needed)
            // e.g. mapping internal button symbols to math.js equivalents
            // We kept standard operators +, -, *, /, %, ^, (, ) which math.js natively understands.
            // Functions like sin(, cos(, sqrt( are appended directly and wait for closing parenthesis.
            
            // Math.js evaluation
            // We use math.evaluate. math.js parses string correctly.
            // Note: If user forgets closing parenthesis, math.js might throw, so we catch it.
            let result = math.evaluate(currentInput);
            
            // Handle floating point precision issues (e.g. 0.1 + 0.2 = 0.30000000000000004)
            result = math.format(result, { precision: 14 });
            
            currentInput = result.toString();
            updateDisplay(currentInput);
            isCalculated = true;
            
        } catch (error) {
            displayHistory.innerText = 'Error';
            updateDisplay('Invalid Expression');
            currentInput = '';
            isCalculated = true;
        }
    }

    // Button Click Handling
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            // Provide a small tactile animation effect by resetting animation class (optional)
            
            const action = button.getAttribute('data-action');
            const value = button.getAttribute('data-value');

            if (action === 'clear') {
                clearAll();
            } else if (action === 'delete') {
                deleteLast();
            } else if (action === 'calculate') {
                calculate();
            } else {
                if (value) {
                    appendInput(value);
                }
            }
        });
    });

    // Keyboard Support
    document.addEventListener('keydown', (e) => {
        const key = e.key;

        // Numbers & Operators
        if (/[0-9\+\-\*\/\%\^\(\)\.]/.test(key)) {
            e.preventDefault();
            appendInput(key);
        }
        // Enter / Equal
        else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            calculate();
        }
        // Backspace
        else if (key === 'Backspace') {
            e.preventDefault();
            deleteLast();
        }
        // Escape / Clear
        else if (key === 'Escape') {
            e.preventDefault();
            clearAll();
        }
    });
});
