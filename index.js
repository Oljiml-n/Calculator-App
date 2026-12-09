const display = document.getElementById('display');
const degBtn = document.getElementById('deg-btn');
let isDeg = true;

function appendToDisplay(input) {
    if (display.value === "Error") display.value = "";
    display.value += input;
}

function clearDisplay() {
    display.value = "";
}

function delDisplay() {
    if (display.value === "Error") { display.value = ""; return; }
    display.value = display.value.slice(0, -1);
}

function toggleDeg() {
    isDeg = !isDeg;
    degBtn.textContent = isDeg ? "Deg" : "Rad";
}

// math helpers used inside expressions
const toRad = (x) => (isDeg ? (x * Math.PI) / 180 : x);
const mathFns = {
    sin: (x) => Math.sin(toRad(x)),
    cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    log: (x) => Math.log10(x),
    ln: (x) => Math.log(x),
    sqrt: (x) => Math.sqrt(x),
    fact: (n) => {
        if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    },
};

function calculate() {
    try {
        let expr = display.value;
        if (!expr) return;

        // only allow characters a calculator could produce
        if (!/^[0-9+\-×÷*/().^%!πe√sincotalg\s]+$/.test(expr)) {
            throw new Error("Invalid input");
        }

        expr = expr
            // implicit multiplication: 2π, 3(4), 2sin(30) ...
            .replace(/(\d|\)|π|e)(?=(π|e|sin|cos|tan|log|ln|√|\())/g, "$1*")
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/\^/g, "**")
            .replace(/π/g, "(Math.PI)")
            .replace(/\be\b|(?<![a-z])e(?![a-z])/g, "(Math.E)")
            .replace(/√/g, "sqrt")
            .replace(/(\d+\.?\d*)%/g, "($1/100)")
            .replace(/(\d+)!/g, "fact($1)");

        const fn = new Function(
            "sin", "cos", "tan", "log", "ln", "sqrt", "fact", "Math",
            `"use strict"; return (${expr});`
        );
        const result = fn(
            mathFns.sin, mathFns.cos, mathFns.tan,
            mathFns.log, mathFns.ln, mathFns.sqrt, mathFns.fact, Math
        );

        if (typeof result !== "number" || !Number.isFinite(result)) {
            throw new Error("Math error");
        }
        // trims floating-point noise like 0.1+0.2
        display.value = String(parseFloat(result.toPrecision(12)));
    } catch (error) {
        display.value = "Error";
    }
}