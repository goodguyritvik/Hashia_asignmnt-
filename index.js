/**
 * Hashira Placements Assignment Solution in JavaScript (Node.js)
 * 
 * This script reads polynomial roots in various bases from JSON input,
 * converts them to decimal using BigInt, and computes the constant term f(0)
 * of the polynomial using Lagrange interpolation.
 */

// Sample input JSON (replace with actual input or read from file)
// const input = {
//   "keys": {
//     "n": 4,
//     "k": 3
//   },
//   "1": {
//     "base": "10",
//     "value": "4"
//   },
//   "2": {
//     "base": "2",
//     "value": "111"
//   },
//   "3": {
//     "base": "10",
//     "value": "12"
//   },
//   "6": {
//     "base": "4",
//     "value": "213"
//   }
// };

const fs = require('fs');

const input = JSON.parse(fs.readFileSync('input2.json', 'utf-8'));

/**
 * Convert a string number from given base to BigInt decimal.
 * Supports bases up to 16 and large numbers.
 * @param {string} baseStr - The base as string (e.g., "10", "2", "16")
 * @param {string} valueStr - The number in the given base
 * @returns {BigInt} - Decimal BigInt representation
 */
function convertToDecimal(baseStr, valueStr) {
  const base = BigInt(baseStr);
  const digits = valueStr.toLowerCase();
  const digitMap = {
    '0': 0n, '1': 1n, '2': 2n, '3': 3n, '4': 4n,
    '5': 5n, '6': 6n, '7': 7n, '8': 8n, '9': 9n,
    'a': 10n, 'b': 11n, 'c': 12n, 'd': 13n, 'e': 14n, 'f': 15n
  };
  let result = 0n;
  for (let i = 0; i < digits.length; i++) {
    const digit = digitMap[digits[i]];
    if (digit === undefined || digit >= base) {
      throw new Error(`Invalid digit '${digits[i]}' for base ${base}`);
    }
    result = result * base + digit;
  }
  return result;
}

/**
 * Compute GCD of two BigInts using Euclidean algorithm.
 * @param {BigInt} a 
 * @param {BigInt} b 
 * @returns {BigInt} gcd
 */
function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

/**
 * Lagrange interpolation to find f(0) given points.
 * f(0) = Σ y_i * Π (0 - x_j) / (x_i - x_j) for j != i
 * Uses BigInt arithmetic and fraction simplification.
 * @param {Array} points - Array of {x: BigInt, y: BigInt}
 * @returns {string} - f(0) as string
 */

function lagrangeInterpolation(points) {
  const k = points.length;

  // Initialize sum fraction numerator and denominator
  let sumNumer = 0n;
  let sumDenom = 1n;

  for (let i = 0; i < k; i++) {
    // Compute numerator and denominator for L_i(0)
    let termNumer = points[i].y;
    let termDenom = 1n;

    for (let j = 0; j < k; j++) {
      if (i !== j) {
        termNumer *= -points[j].x; // (0 - x_j)
        termDenom *= points[i].x - points[j].x;
      }
    }

    // Add term fraction to sum fraction: sum + term
    // sum = sumNumer/sumDenom, term = termNumer/termDenom
    const newNumer = sumNumer * termDenom + termNumer * sumDenom;
    const newDenom = sumDenom * termDenom;

    // Simplify fraction
    const divisor = gcd(newNumer, newDenom);
    sumNumer = newNumer / divisor;
    sumDenom = newDenom / divisor;
  }

  // Additional check: if denominator is not 1, try to multiply numerator and denominator by -1
  if (sumDenom !== 1n) {
    if (sumDenom === -1n) {
      sumDenom = 1n;
      sumNumer = -sumNumer;
    } else {
      throw new Error("Result is not an integer");
    }
  }

  return sumNumer.toString();
}

// Main function
function main(input) {
  const n = input.keys.n;
  const k = input.keys.k;

  // Extract points and convert values to decimal
  const points = [];
  for (let i = 1; i <= n; i++) {
    if (input[i]) {
      const base = input[i].base;
      const value = input[i].value;
      const x = BigInt(i);
      const y = convertToDecimal(base, value);
      points.push({ x, y });
    }
  }

  // Use first k points for interpolation
  const selectedPoints = points.slice(0, k);

  // Compute f(0)
  const result = lagrangeInterpolation(selectedPoints);
  console.log("f(0) =", result);
}

// Run main with sample input
main(input);
