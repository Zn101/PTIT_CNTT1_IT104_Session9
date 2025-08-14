const findFirstEven = (arr) => {
    for (let item of arr) {
        if (typeof item === "number" && item % 2 === 0)
            return item;
    }
};
console.log(findFirstEven([1, 2, 3, 4, 5]));
export {};
