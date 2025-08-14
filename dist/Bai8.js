const partialUpdate = (obj, update) => {
    return Object.assign(Object.assign({}, obj), update);
};
console.log(partialUpdate({ name: "Nguyen A", age: 18, job: "student" }, { age: 19 }));
export {};
