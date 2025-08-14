let identity = <T>(input: T): Array<T> => {
    return [input];
}

console.log(identity({a: 1}));