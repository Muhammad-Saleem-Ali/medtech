export const site = {
  name: "Vetora Surgical",
  description: "Veterinary surgical instruments, procedure packs and reusable operating room supplies for modern veterinary teams.",
  url: process.env.SITE_URL,
  email: process.env.CONTACT_EMAIL,
  phone: process.env.CONTACT_PHONE,
  address: process.env.CONTACT_ADDRESS,
};

export const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Products", href: "/products" },
  { label: "Quality", href: "/quality" },
  { label: "Contact Us", href: "/contact" },
];
