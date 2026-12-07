console.log("start")

setTimeout(() => {
  console.log("first timeout")
}, 2000)

Promise.resolve().then(() => {
  console.log("first promise")
})

setTimeout(() => {
  console.log("second timeout")
}, 3000)

Promise.resolve().then(() => {
  console.log("second promise")
})

console.log("end")
