import { useState } from "react"

export function useExample() {
  const [example] = useState("Example")

  const sayHello = () => {
    console.log("Hello")
  }

  return { example, sayHello }
}
