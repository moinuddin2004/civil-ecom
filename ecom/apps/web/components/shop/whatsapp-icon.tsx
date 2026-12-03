import type { SVGProps } from 'react';

/**
 * The WhatsApp logo (speech bubble with a handset), drawn in `currentColor` so it follows the
 * button's text colour. Lucide has no brand icons, and its chat bubble reads as generic chat.
 */
export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        d="M12.1 1.3a10.5 10.5 0 0 0-9.2 15.6l-1.6 5.8 5.9-1.5A10.5 10.5 0 1 0 12.1 1.3Zm0 1.9a8.6 8.6 0 1 1-4.2 16.1l-.4-.2-3.5.9 1-3.4-.3-.5a8.6 8.6 0 0 1 7.4-12.9Z"
      />
      <path d="M8.5 6.7c-.3 0-.6.1-.8.4-.5.5-1 1.2-1 2.2 0 1.2.8 2.6 2.4 4.3 1.7 1.8 4.2 3.4 6.3 3.4 1 0 2.2-.7 2.4-1.5l.1-1c0-.2-.1-.3-.3-.4l-2.3-1.1c-.3-.1-.5-.1-.7.2l-.8 1c-.2.2-.4.2-.6.1a8.1 8.1 0 0 1-3.6-3.1c-.2-.2-.1-.4 0-.5l.7-.9c.2-.2.2-.4.1-.7l-1-2.2c-.1-.2-.2-.3-.5-.3Z" />
    </svg>
  );
}
