const mergeObject = (obj1, obj2) => (Object.assign(Object.assign({}, obj1), obj2));
const person = { name: "Nguyen A", age: 18 };
const job = { title: "student", class: "class1" };
const merge = mergeObject(person, job);
console.log(merge);
export {};
