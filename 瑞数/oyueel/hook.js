function watch(obj, name) {
    return new Proxy(obj, {
        // 1. 拦截属性读取
        get(target, property, receiver) {
            console.log('Get', ' 对象==> ', name, ' 获取属性==> ', String(property))
            return Reflect.get(target, property, receiver)
        },

        // 2. 拦截属性设置/赋值
        set(target, property, value, receiver) {
            console.log('Set', ' 对象==> ', name, ' 设置属性==> ', String(property), ' 值为==> ', value)
            return Reflect.set(target, property, value, receiver)
        },

        // 3. 补全：拦截 Object.keys(), for...in, Object.getOwnPropertyNames() 等
        ownKeys(target) {
            console.log('OwnKeys', ' 对象==> ', name, ' 获取了所有键名')
            return Reflect.ownKeys(target)
            // 注意：必须返回一个数组，Reflect.ownKeys(target) 会返回 target 的所有自身属性键
        },

        // 4. 补全：拦截 `key in window` 或 `key in obj` 操作
        has(target, property) {
            console.log('Has', ' 对象==> ', name, ' 检查是否存在属性==> ', String(property))
            return Reflect.has(target, property)
            // 注意：必须返回一个布尔值
        }
    })
}