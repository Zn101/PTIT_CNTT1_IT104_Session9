const flatten = (arr) => {
    const result = [];
    for (const Arr of arr) {
        result.push(...Arr);
    }
    return result;
};
console.log(flatten([[1, 2], [3, 4], [5, 6]]));
export {};
