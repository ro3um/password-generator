const LOWER_CASE = 'abcdefghijkmnpqrstuvwxyz';
const UPPER_CASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SPECIAL_CHARS = '!@#$%&*()';

function secureRandom(max) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] % max;
}

function generateKeyboardSequences() {
    const rows = [
        "`1234567890-=",
        "qwertyuiop[]\\",
        "asdfghjkl;'",
        "zxcvbnm,./"
    ];

    let sequences = [];

    rows.forEach(row => {
        for (let i = 0; i < row.length - 1; i++) {
            const a = row[i];
            const b = row[i + 1];

            sequences.push(a + b);
            sequences.push(b + a);

            if (/[a-z]/.test(a) && /[a-z]/.test(b)) {
                sequences.push(a.toUpperCase() + b.toUpperCase());
                sequences.push(b.toUpperCase() + a.toUpperCase());

                sequences.push(a.toUpperCase() + b);
                sequences.push(a + b.toUpperCase());

                sequences.push(b.toUpperCase() + a);
                sequences.push(b + a.toUpperCase());
            }
        }
    });

    return sequences;
}

const AVOID_SEQUENCES = generateKeyboardSequences();

function countOccurrences(str, char) {
    return str.split(char).length - 1;
}

function isSequentialOrRepeating(newChar, currentPassword) {

    if (countOccurrences(currentPassword, newChar) >= 2) {
        return true;
    }

    if (currentPassword.length > 0) {

        const lastChar = currentPassword.slice(-1);
        const pair = lastChar + newChar;

        if (AVOID_SEQUENCES.includes(pair)) {
            return true;
        }
    }

    return false;
}

function shuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = secureRandom(i + 1);

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

function evaluateStrength(length) {

    const strengthElement = document.getElementById('strength');

    if (length >= 18) {
        strengthElement.textContent = '🟢 Складність: Дуже висока';
        strengthElement.style.color = '#15803d';
    } else if (length >= 14) {
        strengthElement.textContent = '🟡 Складність: Висока';
        strengthElement.style.color = '#ca8a04';
    } else if (length >= 10) {
        strengthElement.textContent = '🟠 Складність: Середня';
        strengthElement.style.color = '#ea580c';
    } else {
        strengthElement.textContent = '🔴 Складність: Базова';
        strengthElement.style.color = '#dc2626';
    }
}

function generatePassword() {

    let passwordLength = parseInt(
        document.getElementById('length-input').value,
        10
    );

    if (
        isNaN(passwordLength) ||
        passwordLength < 8 ||
        passwordLength > 20
    ) {
        passwordLength = 12;
        document.getElementById('length-input').value = 12;
    }
    document.getElementById('length-slider').value = passwordLength;

    const includeSpecial =
        document.getElementById('include-special').checked;

    const allChars =
        LOWER_CASE +
        UPPER_CASE +
        NUMBERS +
        (includeSpecial ? SPECIAL_CHARS : '');

    let password = [];

    const requiredChars = [
        LOWER_CASE[secureRandom(LOWER_CASE.length)],
        UPPER_CASE[secureRandom(UPPER_CASE.length)],
        NUMBERS[secureRandom(NUMBERS.length)]
    ];

    if (includeSpecial) {
        requiredChars.push(
            SPECIAL_CHARS[secureRandom(SPECIAL_CHARS.length)]
        );
    }

    requiredChars.forEach(char => {

        if (
            password.length < passwordLength &&
            !isSequentialOrRepeating(
                char,
                password.join('')
            )
        ) {
            password.push(char);
        }
    });

    let attempts = 0;

    while (
        password.length < passwordLength &&
        attempts < 5000
    ) {

        const newChar =
            allChars[secureRandom(allChars.length)];

        if (
            !isSequentialOrRepeating(
                newChar,
                password.join('')
            )
        ) {
            password.push(newChar);
        }

        attempts++;
    }

    shuffle(password);

    const finalPassword = password.join('');

    document.getElementById('password-output').value =
        finalPassword;

    document.getElementById('message').textContent =
        `✅ Пароль довжиною ${finalPassword.length} символів згенеровано`;

    evaluateStrength(finalPassword.length);
}

async function copyPassword() {

    const passwordField =
        document.getElementById('password-output');

    if (
        !passwordField.value ||
        passwordField.value.includes('Натисніть')
    ) {
        document.getElementById('message').textContent =
            'Спочатку згенеруйте пароль';
        return;
    }

    try {

        await navigator.clipboard.writeText(
            passwordField.value
        );

        document.getElementById('message').textContent =
            '✅ Пароль скопійовано';

    } catch (error) {

        document.getElementById('message').textContent =
            '❌ Помилка копіювання';

        console.error(error);
    }
}

function changeLength(delta) {

    const input =
        document.getElementById('length-input');

    let value = parseInt(input.value, 10);

    if (isNaN(value)) {
        value = 12;
    }

    value += delta;

    if (value < 8) value = 8;
    if (value > 20) value = 20;

    input.value = value;
    document.getElementById('length-slider').value = value;

    evaluateStrength(value);
}

document
    .getElementById('length-slider')
    .addEventListener('input', event => {
        const value = Number(event.target.value);
        document.getElementById('length-input').value = value;
        evaluateStrength(value);
    });

document
    .getElementById('length-input')
    .addEventListener('change', () => {
        const input = document.getElementById('length-input');
        let value = parseInt(input.value, 10);

        if (isNaN(value)) value = 12;
        value = Math.max(8, Math.min(20, value));

        input.value = value;
        document.getElementById('length-slider').value = value;
        evaluateStrength(
            value
        );
    });

document
    .getElementById('include-special')
    .addEventListener('change', generatePassword);

window.addEventListener('load', () => {
    evaluateStrength(12);
    generatePassword();
});