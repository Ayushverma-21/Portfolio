package TechMart

import System

func subtotalPrice(unitPrice int32, quantity int32) int32 {
    return unitPrice * quantity
}

func totalWithShipping(subtotal int32, shipping int32) int32 {
    return subtotal + shipping
}

func Main() {
    let electronicsSubtotal = subtotalPrice(1299, 1) + subtotalPrice(499, 1)
    let shipping = 99
    let total = totalWithShipping(electronicsSubtotal, shipping)

    Console.WriteLine("TechMart checkout subtotal: ${electronicsSubtotal}")
    Console.WriteLine("TechMart checkout total with shipping: ${total}")
}
