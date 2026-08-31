# SoftProPay

Build a complete, professional, mobile-first frontend for a digital product selling website.

The website will sell legally authorized digital products and digital services such as:

ChatGPT subscription assistance

Claude subscription assistance

Coursera plans and course access

Windows product licenses

Microsoft Office licenses

Antivirus software

Developer tools

Design and productivity tools

Cloud service packages

Other licensed digital products

The platform will not use a traditional automated checkout or payment gateway.

Customers will:

Select a product

Choose a package or plan

Click “Order on WhatsApp” or “Order on Telegram”

Send the automatically generated order message

Receive the Send Money payment number and instructions

Send payment manually

Submit the transaction ID and payment screenshot

Receive the product or service through WhatsApp, Telegram or email

Important Compliance Requirement

Do not design the website for:

Stolen accounts

Cracked software

Unauthorized license keys

Shared credentials without permission

Fake subscriptions

Misleading lifetime access

Products that violate platform policies

The website should support authorized license products, gift cards, setup services, official subscriptions, digital delivery services and legitimate subscription assistance.

Main Goal

Create a trustworthy, polished and conversion-focused digital product storefront suitable for Bangladesh and international customers.

The frontend should feel like a modern SaaS marketplace, but the buying experience must remain simple and direct through WhatsApp and Telegram.

The customer should never feel confused about:

Product price

Package duration

Supported devices

Region restrictions

Delivery time

Payment method

Refund or replacement conditions

What information they must send

How to contact support

Technology Stack

Use:

Next.js 15 with App Router

TypeScript

Tailwind CSS

shadcn/ui

Lucide React icons

Framer Motion for subtle animation

React Hook Form

Zod validation

Zustand or React Context for cart and order state

Local storage for cart and recently viewed products

Mock JSON data for frontend demonstration

Do not build a backend or payment gateway yet.

Structure the frontend so APIs, database, authentication and order management can be connected later.

Design Direction

Create a premium, clean and professional digital commerce interface.

The visual style should be:

Modern

Trustworthy

Minimal

Conversion-focused

Mobile-first

Fast-loading

Easy to understand

Suitable for Bangladeshi customers

Suitable for international customers

Professional enough for paid advertising

Avoid:

Excessive gradients

Too many colors

Overuse of glassmorphism

Large decorative elements

Fake urgency

Fake sales counters

Fake reviews

Fake stock indicators

Distracting animations

Complicated checkout steps

Suggested Color System

Use a professional color palette:

Primary: deep blue or indigo

Secondary: violet or blue-purple

Success: green

WhatsApp action: WhatsApp-compatible green

Telegram action: Telegram-compatible blue

Warning: amber

Error: red

Background: off-white or very light gray

Card background: white

Text: dark slate

Border: subtle gray

Use color carefully and maintain strong contrast.

Support both light mode and dark mode.

Responsive Requirements

The website must work perfectly on:

320px mobile

360px mobile

375px mobile

390px mobile

430px mobile

Tablets

Laptops

Desktop monitors

Large screens

Mobile experience is the highest priority.

On mobile:

Use a compact sticky header

Use a drawer navigation

Use full-width buttons

Keep WhatsApp and Telegram buttons easy to reach

Use sticky product action buttons

Avoid wide tables

Avoid horizontal scrolling

Keep all touch targets at least 44px

Make product filters available through a bottom sheet or drawer

Keep text readable without zooming

Make payment instruction cards easy to copy

Make screenshot upload UI mobile-friendly

Main Purchase Flow

The main buying process should be:

Product Selection
→ Package Selection
→ Order Summary
→ Choose WhatsApp or Telegram
→ Generate Order Message
→ Customer Sends Message
→ Customer Receives Send Money Instructions
→ Customer Sends Payment
→ Customer Submits Transaction ID and Screenshot
→ Manual Verification
→ Product Delivery

Do not add credit card forms or online payment gateway checkout.

WhatsApp and Telegram Order System

Every product page, product card, cart page and order summary should support:

Order on WhatsApp

Order on Telegram

The buttons should generate a professional pre-filled message.

Example WhatsApp or Telegram order message:

Hello, I would like to place an order.

Product: ChatGPT Plus Subscription Assistance
Package: 1 Month
Quantity: 1
Price: ৳2,500
Delivery Method: WhatsApp
Customer Name: [Customer Name]
Customer Email: [Customer Email]
Customer Phone: [Customer Phone]
Order Reference: DGS-10245

Please send me the Send Money payment instructions.

Create a reusable function to generate this message dynamically from selected product data.

Encode the message correctly for:

WhatsApp URL

Telegram share or direct message link

Store WhatsApp and Telegram contact details in a central configuration file.

Example:

siteConfig.ts

whatsappNumber

whatsappDisplayNumber

telegramUsername

telegramDisplayName

supportEmail

businessName

businessHours

defaultCurrency

paymentNumbers

Do not hardcode contact information throughout multiple components.

Send Money Payment Flow

Payment will be completed manually through Send Money.

Create a professional payment instruction interface supporting placeholders for:

bKash Send Money

Nagad Send Money

Rocket Send Money

Bank transfer

Other manually configured payment methods

Each payment method card should show:

Payment method name

Send Money number

Account type

Account holder name

Amount to send

Copy number button

Copy amount button

Important instructions

Transaction ID requirement

Screenshot requirement

Verification time

Warning not to use Cash Out

Warning not to add unnecessary reference text unless instructed

Example payment instruction:

Send Money Number: 01XXXXXXXXX
Account Type: Personal
Amount: ৳2,500
Method: Send Money only

After payment, send the transaction ID and payment screenshot through WhatsApp or Telegram.

Add a visible notice:

“Do not use Cash Out. Please use Send Money only.”

Add another notice:

“Your order will be processed after manual payment verification.”

Main Pages

1. Home Page

Create a polished ecommerce homepage including:

Announcement bar

Responsive navigation

Brand logo

Search bar

Product categories

WhatsApp support button

Telegram support button

Cart icon

Hero section

Featured categories

Popular products

Best-selling products

Special offers

How ordering works

Payment process

Trust indicators

Customer reviews

Frequently asked questions

Support section

Footer

Hero title:

“Premium Digital Products, Delivered with Trusted Support”

Hero supporting text:

“Order software licenses, AI subscriptions, courses and digital services through WhatsApp or Telegram with secure Send Money payment and reliable support.”

Hero buttons:

Browse Products

Order via WhatsApp

Add a smaller Telegram button beside or below the primary WhatsApp action.

Trust badges:

Verified Digital Products

WhatsApp and Telegram Support

Send Money Payment

Fast Digital Delivery

Manual Payment Verification

Customer Assistance

Replacement Support

2. Product Listing Page

Create a professional responsive marketplace layout.

Include:

Search bar

Category filter

Brand filter

Price range

Product type

Duration filter

Availability filter

Device support filter

Rating filter

Sort by popularity

Sort by price

Sort by newest

Sort by rating

Product grid

Product count

Load more or pagination

Mobile filter drawer

Loading skeleton

Empty state

Error state

Product card should include:

Product image or logo

Product title

Brand

Short description

Starting price

Original price

Discount

Available duration

Delivery time

Rating

Review count

Product badge

View details

Order on WhatsApp

Order on Telegram

Add to cart

Wishlist

The direct message buttons must remain visible but not overcrowd the card.

On smaller mobile cards, use:

Primary button: Order Now

Secondary menu or sheet: WhatsApp / Telegram / Add to Cart

3. Product Details Page

Include:

Product image gallery

Product logo

Product name

Brand

Rating

Review count

Availability

Price

Original price

Discount percentage

Package selector

Duration selector

Number of devices

Region

Account or license type

Delivery method

Estimated delivery time

Quantity selector

Add to cart

Order on WhatsApp

Order on Telegram

Wishlist

Share button

Product description

Key features

What the customer receives

Device compatibility

Requirements

Activation process

Delivery process

Payment process

Refund policy

Replacement policy

Restrictions

FAQ

Reviews

Related products

Recently viewed products

Add a clear information box:

What You Will Receive:

Selected subscription or license

Activation or setup instructions

WhatsApp or Telegram delivery support

Payment confirmation

Replacement support where applicable

Add another information box:

Before Ordering:

Check the selected duration

Check supported device

Check region restrictions

Confirm your contact number

Confirm the delivery method

Read the refund and replacement terms

On mobile, add a sticky bottom purchase bar containing:

Selected price

WhatsApp order button

Telegram order button

4. Order Summary Page

Create an order review page before opening WhatsApp or Telegram.

Include:

Product

Selected package

Duration

Quantity

Unit price

Total price

Delivery method

Customer information

Order reference

Coupon discount if applicable

Final amount

Edit order button

Continue with WhatsApp

Continue with Telegram

Customer fields:

Full name

Mobile number

Email address

Preferred contact method

Preferred delivery method

Optional note

Use React Hook Form and Zod validation.

After form submission, generate the complete order message dynamically.

5. Cart Page

Include:

Cart products

Product thumbnail

Product title

Selected plan

Duration

Quantity

Price

Remove button

Save for later

Coupon field

Subtotal

Discount

Total

Continue shopping

Proceed to order summary

Order full cart through WhatsApp

Order full cart through Telegram

Add a notice:

“Please verify product duration, device support and region requirements before submitting your order.”

6. Payment Instructions Page

Create a professional manual payment page.

Include:

Order reference

Customer name

Selected products

Total payment amount

Available Send Money methods

Payment instructions

Copy payment number

Copy total amount

Transaction ID field

Payment sender number

Payment method selector

Screenshot upload UI

Submit payment proof button

Send proof through WhatsApp

Send proof through Telegram

Payment verification status

Support contact

Since there is no backend, use a frontend demonstration flow.

After entering payment details, generate a proof submission message such as:

Hello, I have completed the payment.

Order Reference: DGS-10245
Payment Method: bKash Send Money
Amount: ৳2,500
Transaction ID: XXXXXXXX
Sender Number: 01XXXXXXXXX

I am attaching the payment screenshot for verification.

Add a note:

“Payment screenshots cannot be automatically attached through a web-generated WhatsApp link. The customer should manually attach the screenshot after opening WhatsApp or Telegram.”

7. Order Confirmation Page

Include:

Success icon

Order submitted message

Order reference

Product details

Total amount

Preferred communication channel

Payment status

Delivery status

Next steps

Contact on WhatsApp

Contact on Telegram

Return to products

Example message:

“Your order request has been prepared successfully. Complete the Send Money payment and submit the transaction details through WhatsApp or Telegram.”

Order status steps:

Order created

Payment instructions sent

Payment submitted

Payment under review

Payment verified

Product processing

Product delivered

8. Order Tracking Page

Allow customers to enter:

Order reference

Phone number

Display a frontend demo order timeline:

Order received

Awaiting payment

Payment submitted

Verification in progress

Payment verified

Product processing

Product delivered

Order completed

Add WhatsApp and Telegram support buttons beside the order status.

9. Support Page

Support should be focused only on:

WhatsApp

Telegram

FAQ

Help articles

Do not add live chat from another provider.

Include:

WhatsApp support card

Telegram support card

Business hours

Expected response time

Product support

Payment support

Activation support

Delivery support

Replacement support

FAQ search

Common issues

Order reference guide

WhatsApp support card:

Open WhatsApp

Copy WhatsApp number

Business hours

Response time

Telegram support card:

Open Telegram

Copy Telegram username

Business hours

Response time

10. FAQ Page

FAQ categories:

General

Product authenticity

How to order

WhatsApp ordering

Telegram ordering

Send Money payment

Payment verification

Transaction ID

Payment screenshot

Digital delivery

Activation

Product duration

Region restrictions

Refund

Replacement

Customer support

Use a searchable accordion layout.

11. About Page

Include:

Company introduction

Mission

Commitment to authentic digital products

Manual customer support

Payment verification process

Product delivery process

Customer-first service

WhatsApp and Telegram support commitment

12. Contact Page

Do not create a complicated contact form.

Include only:

WhatsApp contact

Telegram contact

Support email as optional information

Business hours

Average response time

Social links if configured

Primary CTA:

Message on WhatsApp

Secondary CTA:

Message on Telegram

13. Legal Pages

Create:

Terms and Conditions

Privacy Policy

Refund Policy

Replacement Policy

Delivery Policy

Payment Policy

Acceptable Use Policy

The Payment Policy page should clearly explain:

Payments are made manually through Send Money

Customers must use the correct number

Customers must verify the amount

Customers must provide transaction ID

Screenshots may be requested

Orders are processed after verification

Incorrect payment information may delay the order

Refund eligibility depends on product delivery status and product type

Navigation Requirements

Desktop header:

Logo

Products

Categories

Special Offers

How to Order

Track Order

Support

WhatsApp

Telegram

Cart

Mobile header:

Menu icon

Logo

Search icon

Cart icon

Mobile menu:

Products

Categories

Offers

How to Order

Payment Guide

Track Order

WhatsApp Support

Telegram Support

Legal pages

Add an optional floating WhatsApp button.

Do not show multiple floating contact buttons that cover important content.

Footer Requirements

Include:

Business summary

Product categories

Ordering guide

Payment guide

Customer support

WhatsApp

Telegram

Legal links

Refund policy

Replacement policy

Delivery policy

Business hours

Copyright

Currency selector

Trust badges

How Ordering Works Section

Create a clean six-step visual process:

Select a Product

Choose a Package

Send Order on WhatsApp or Telegram

Receive Send Money Instructions

Submit Transaction ID and Screenshot

Receive Your Digital Product

Use responsive step cards with clear icons.

Reusable Components

Create reusable components for:

AnnouncementBar

Navbar

MobileMenu

SearchDialog

CategoryMenu

ProductCard

ProductGrid

ProductFilters

ProductSort

PriceDisplay

DiscountBadge

RatingStars

TrustBadge

PackageSelector

DurationSelector

DeviceInformation

RegionInformation

DeliveryInformation

OrderOnWhatsAppButton

OrderOnTelegramButton

WhatsAppSupportButton

TelegramSupportButton

FloatingWhatsAppButton

AddToCartButton

CartDrawer

OrderSummary

CustomerInformationForm

PaymentMethodCard

SendMoneyInstructions

CopyButton

PaymentProofForm

OrderStatusTimeline

FAQAccordion

ReviewCard

EmptyState

LoadingSkeleton

ErrorState

ToastNotification

ConfirmationDialog

Footer

Product Data Structure

Create reusable TypeScript interfaces for:

Product

ProductCategory

ProductPackage

ProductDuration

LicenseType

DeliveryMethod

Order

OrderItem

Customer

PaymentMethod

PaymentProof

Review

Coupon

FAQ

SiteConfig

Example Product fields:

id

slug

title

brand

category

shortDescription

description

logo

images

originalPrice

salePrice

currency

discountPercentage

packages

durations

deviceLimit

supportedDevices

region

licenseType

deliveryMethod

deliveryTime

availability

rating

reviewCount

features

requirements

activationSteps

restrictions

refundPolicy

replacementPolicy

isFeatured

isBestSeller

isVerified

isInstantDelivery

Example PaymentMethod fields:

id

name

type

number

accountType

accountHolder

instructions

isActive

logo

Demo Products

Add professional demo products such as:

ChatGPT Plus Subscription Assistance

Claude Pro Subscription Assistance

Coursera Plus Annual Plan

Windows 11 Pro License

Microsoft Office 2024 License

Canva Pro Plan

Adobe Creative Cloud Plan

Grammarly Premium

GitHub Copilot Plan

JetBrains Developer Tools

Antivirus Security License

Cloud Storage Plan

Clearly mark all data as demo data.

Do not make false claims such as:

Official partner

Authorized reseller

Guaranteed lifetime

Unlimited permanent access

unless those claims are actually verified.

UX Requirements

Implement:

Product search

Search suggestions

Category navigation

Product filtering

Product sorting

Recently viewed products

Wishlist

Cart persistence

Coupon UI

Copy payment number

Copy payment amount

Copy order reference

Dynamic WhatsApp message generation

Dynamic Telegram message generation

Toast notifications

Loading skeletons

Empty states

Error states

Form validation

Breadcrumb navigation

Sticky mobile action bar

Responsive order summary

Responsive payment cards

Accessible keyboard navigation

Visible focus states

Proper ARIA labels

Confirmation dialogs

Dark mode

Trust and Conversion Requirements

Use trust elements such as:

Verified Product

Manual Payment Verification

Secure Order Communication

WhatsApp Support

Telegram Support

Fast Delivery

Transparent Pricing

Clear Product Restrictions

Refund and Replacement Information

Activation Assistance

Do not use:

Fake countdown timers

Fake limited stock

Fake live visitor counts

Fake purchase popups

Fabricated reviews

Misleading discounts

Deceptive urgency

SEO Requirements

Add:

Page titles

Meta descriptions

Open Graph metadata

Product structured data

Breadcrumb structured data

FAQ structured data

Semantic HTML

Clean URLs

Product-specific metadata

Optimized images

Performance Requirements

Use Next.js Image

Lazy-load non-critical sections

Minimize unnecessary client components

Use server components where appropriate

Optimize fonts

Prevent layout shifts

Avoid heavy animations

Maintain strong Core Web Vitals

Keep mobile loading fast

Avoid unnecessary third-party scripts

Accessibility Requirements

Follow WCAG-friendly practices:

Strong color contrast

Keyboard-accessible navigation

Screen-reader labels

Accessible forms

Proper heading hierarchy

Visible focus indicators

Descriptive buttons

Input error messages

Touch targets of at least 44px

Accessible modals and drawers

Suggested Project Structure

src/
app/
page.tsx
products/
products/[slug]/
category/
cart/
order/
payment/
order-success/
track-order/
support/
how-to-order/
payment-guide/
faq/
about/
contact/
legal/
components/
layout/
home/
product/
cart/
order/
payment/
support/
shared/
ui/
config/
siteConfig.ts
data/
products.ts
categories.ts
paymentMethods.ts
faqs.ts
hooks/
lib/
generateWhatsAppMessage.ts
generateTelegramMessage.ts
formatCurrency.ts
store/
types/
utils/

Final Output Requirements

Generate:

Complete responsive pages

Premium mobile-first design

Reusable TypeScript components

Mock product data

Mock payment method data

Dynamic WhatsApp order links

Dynamic Telegram order links

Send Money payment instruction UI

Payment proof submission UI

Functional cart

Customer information form

Order message generator

Mobile navigation

Product search and filters

Order tracking demo

FAQ and support pages

Dark mode

Loading, empty and error states

No broken routes

No horizontal overflow

No TypeScript errors

No console errors

No payment gateway or card payment form

No unnecessary account registration requirement

Production-quality frontend styling

The final website should look like a credible international digital product business, while keeping the entire order, payment verification and customer support process simple through WhatsApp and Telegram.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://softpropay.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6d88eaea-934a-4299-99f6-b6433dae87a4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
