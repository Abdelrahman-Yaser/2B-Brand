import { FaWhatsapp } from "react-icons/fa";

export default function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/201143497181"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className="inline-flex items-center justify-center text-white hover:text-[#128C7E] transition-colors duration-300"
    >
      <FaWhatsapp size={28} />
    </a>
  );
}