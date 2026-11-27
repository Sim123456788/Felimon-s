/** Store policies. Shared by the policy pages so the same rules appear everywhere. */
import { formatPeso } from "./format";
import { siteConfig as c } from "./siteConfig";

export const POLICY_UPDATED = "2026-11-26";

type Sections = [string, string | string[]][];

const contact = `${c.name}, ${c.address}. Email ${c.email}, phone ${c.phone}.`;
const free = formatPeso(c.freeShippingThreshold);

export const TERMS: Sections = [
  ["About these terms", `These Terms of Service apply when you browse or buy from the ${c.name} online store (“we”, “us”). ${c.name} is based in ${c.address}. By creating an account or placing an order, you agree to these terms, our Privacy Policy, our Shipping Policy and our Returns & Exchanges policy.`],
  ["Your account", "Keep your password private and tell us right away if you think someone else has used your account. You are responsible for activity on your account. You must be at least 18 years old to create an account and place orders, or have a parent or guardian do so for you.\n\nWe may suspend accounts used for fraud, abuse or reselling in breach of purchase limits."],
  ["Products and pricing", [
    "All prices are in Philippine pesos (₱) and include applicable taxes. Delivery fees are shown at checkout before you pay.",
    "We sell authentic products only. Colors on screen may differ slightly from the actual item.",
    "We may limit quantities per customer, especially on limited releases.",
    "If an item is listed at an obviously wrong price, or turns out to be out of stock after you order, we will contact you and either confirm at the correct price with your agreement or cancel and fully refund that item.",
  ]],
  ["Orders", "Your order is an offer to buy. A contract is formed when we confirm the order by email. We may decline or cancel an order before it ships, for example because of a pricing error, stock issue or suspected fraud; if we do, we refund any payment in full.\n\nYou can ask to cancel an order that has not been handed to the courier by contacting us with your order number."],
  ["Promotions and rewards", [
    `Member pricing (${c.memberDiscount * 100}% off) and the ${c.welcomeCode} welcome code (${c.welcomeDiscount * 100}% off a first online order) apply to full-priced items only.`,
    "Discounts do not stack: each item receives the single best offer it qualifies for.",
    "Promotions run until their stated end date or while stocks last, and gift cards are excluded.",
    "Rewards points have no cash value, cannot be transferred and may expire if an account is closed.",
  ]],
  ["Payment", "We accept GCash, Maya, credit and debit cards, cash on delivery and bank transfer. Online payments are processed by the payment provider you choose; we never see or store your full card number or wallet PIN. Orders paid by bank transfer are held for 48 hours and cancelled if payment does not arrive."],
  ["Gift cards", "Gift cards are delivered by email, can be used on any product in the store, cannot be exchanged for cash except where the law requires, and are not eligible for discounts."],
  ["Use of the site", "Do not misuse the site, including attempting to access other people’s accounts, interfering with its operation, or scraping it at scale. All content, logos and designs on the site belong to us or our licensors. Brand names are trademarks of their owners and are used only to describe the products we sell."],
  ["Liability", "Nothing in these terms limits your rights under the Consumer Act of the Philippines (Republic Act No. 7394), the Internet Transactions Act of 2023 (Republic Act No. 11967) or other laws that cannot be excluded. Otherwise, we are not responsible for losses that were not reasonably foreseeable, or for delays caused by events outside our reasonable control, such as typhoons, floods or courier disruptions."],
  ["Disputes", `Please contact us first so we can try to fix the problem. You may also bring a complaint to the Department of Trade and Industry (DTI). These terms are governed by the laws of the Republic of the Philippines, and disputes may be brought before the proper courts of Iloilo City, without affecting any right you have to use the courts where you live.`],
  ["Changes", "We may update these terms. The version shown when you place an order applies to that order. The date at the top shows the latest update."],
  ["Contact", contact],
];

export const PRIVACY: Sections = [
  ["Who we are", `${c.name} (${c.address}) is the personal information controller for the data described here. We follow the Data Privacy Act of 2012 (Republic Act No. 10173), its implementing rules, and issuances of the National Privacy Commission (NPC).`],
  ["What we collect", [
    "Account details: name, email address and a securely hashed password.",
    "Order details: delivery name, address, mobile number, items bought, delivery and payment method, and order history.",
    "Messages: what you send through the contact and team sales forms.",
    "Newsletter: your email address if you subscribe.",
    "Technical data: a session cookie that keeps you signed in, and basic server logs (such as IP address and time) kept for security.",
    "On your device only: your bag, wishlist and recently viewed items are kept in your browser’s local storage and are not sent to us until you check out.",
  ]],
  ["What we don’t collect", "We do not receive or store full card numbers, CVV codes, or GCash or Maya PINs. Payment providers handle those directly. We do not sell your personal data."],
  ["Why we use it", [
    "To create and manage your account (contract).",
    "To process, deliver and support your orders, including sending order emails (contract).",
    "To answer inquiries (legitimate interest).",
    "To send newsletters and offers, only if you subscribed; you can unsubscribe anytime (consent).",
    "To prevent fraud and keep the site secure (legitimate interest).",
    "To keep sales records required by tax and other laws (legal obligation).",
  ]],
  ["Who we share it with", "Only as needed to run the store: couriers (name, address and phone for delivery), payment providers (order amount and reference), email and hosting providers that process data on our behalf, and government authorities when the law requires. Our service providers must protect your data and use it only for our instructions."],
  ["Cookies and local storage", "We use one essential cookie to keep you signed in. Your bag and wishlist are saved in your browser’s local storage so they stay after you close the tab. We do not use advertising cookies. The Store Locator page shows an embedded Google Map, which Google may use to set its own cookies under Google’s privacy policy. Clearing your browser’s site data removes the bag and wishlist and signs you out."],
  ["How long we keep it", "Account data is kept while your account is open. Order and payment records are kept for as long as tax and accounting laws require (generally up to 10 years). Inquiries are kept for up to 2 years. Newsletter data is deleted when you unsubscribe. Server security logs are kept for up to 90 days."],
  ["Security", "Passwords are stored as salted hashes, sign-in sessions use secure, HTTP-only cookies, and access to customer data is limited to staff who need it. If a breach affects your personal data, we will notify you and the NPC as the law requires."],
  ["Your rights", `Under the Data Privacy Act you may: be informed; access your data; object to processing; correct inaccurate data; have data erased or blocked; receive a copy in a portable format; and claim damages. Email ${c.email} to exercise any of these rights. We will reply within 15 working days. You may also file a complaint with the National Privacy Commission (privacy.gov.ph).`],
  ["Children", "The store is not directed at children under 18. Purchases for children should be made by a parent or guardian."],
  ["Data protection officer", `Contact our data protection officer at ${c.email}, or write to ${c.name}, ${c.address}.`],
  ["Changes", "We will post updates here and change the date at the top. If a change is significant, we will also email account holders."],
];

export const SHIPPING: Sections = [
  ["Where we ship", `We ship nationwide from our store in ${c.city}. You can also pick up your order at the store for free.`],
  ["Options and fees", c.delivery.map((d) => `${d.label}: ${d.eta}. ${d.fee ? formatPeso(d.fee) : "Free"}.`)],
  ["Free delivery", `Standard delivery is free on orders of ${free} or more after discounts. Gift cards don’t count toward the total. Express delivery is always charged.`],
  ["Delivery times by area", [
    "Iloilo City and the rest of Panay and Guimaras: usually 1 to 3 business days.",
    "Other Visayas areas: usually 2 to 5 business days.",
    "Luzon and Mindanao: usually 3 to 7 business days.",
    "Remote and island areas may take longer.",
  ]],
  ["Processing", "Orders are packed within 1 business day after payment is confirmed (cash on delivery orders are packed right away). Orders placed on weekends or public holidays are packed the next business day. Times are estimates, not guarantees."],
  ["Tracking", "You will get an email when your order is confirmed. Use Track Your Order with your order number and email to check its status anytime."],
  ["Store pickup", `Choose Store pickup at checkout. We will email you when your order is ready at our ${c.city} store. Bring your order number and a valid ID. Orders not collected within 14 days may be cancelled and refunded.`],
  ["Cash on delivery", "Have the exact amount ready. Please inspect the outer packaging before paying. Refusing a cash on delivery parcel without a valid reason may lead us to disable cash on delivery for future orders."],
  ["Delays and problems", "Weather, holidays and courier volume can cause delays; we will keep you informed. If your parcel arrives damaged or the wrong item is inside, take photos and contact us within 48 hours of delivery so we can fix it at no cost to you."],
  ["Contact", contact],
];

export const RETURNS: Sections = [
  ["Change of mind", "If the size or style isn’t right, you can request an exchange or a return within 14 days of delivery or pickup. Items must be unworn and unwashed, in their original box with all tags, and come with your order number. Try shoes on indoors on a clean surface."],
  ["Defective or wrong items", "Your rights under the Consumer Act (Republic Act No. 7394) always apply. If an item is defective, damaged on arrival, not as described or not what you ordered, we will repair, replace or refund it at your choice of remedy allowed by law, and we cover the return shipping. Please report damage on arrival within 48 hours; manufacturing defects can be reported within the warranty period that applies to the product."],
  ["Items we can’t take back for change of mind", ["Gift cards", "Socks and other worn or opened intimate items, for hygiene", "Items marked Final Sale", "Items that show wear, are dirty, or are missing their box or tags"]],
  ["How to start", [
    `Email ${c.email} or use the Contact page within 14 days, with your order number and the reason.`,
    "We will reply within 1 to 2 business days with the next steps.",
    `Bring the item to our ${c.city} store, or ship it using the instructions we send.`,
    "We inspect returns within 3 business days of receiving them.",
  ]],
  ["Exchanges", "Exchanges for a different size or color of the same item are free when stock is available. If the new item costs more, you pay the difference; if it costs less, we refund the difference."],
  ["Refunds", "Approved refunds go back to the original payment method: GCash, Maya and cards usually within 7 to 14 business days after approval, depending on your provider. Cash on delivery and bank transfer refunds are sent by bank transfer or e-wallet within 7 business days. Original delivery fees are refunded only for defective or wrong items."],
  ["Return shipping", "For change of mind returns, you pay the return shipping, or drop the item off at our store for free. We pay return shipping for defective or wrong items."],
  ["Contact", contact],
];
