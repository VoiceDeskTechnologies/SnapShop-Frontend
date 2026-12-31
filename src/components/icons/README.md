# KwikPages icon system

Compatible themes and dashboard surfaces should import icons from `@/components/icons/icon-system` rather than adding another icon library.

- `PlatformIcon` renders a Lucide icon with standard sizes, accessible labels, stroke width, theme color, optional filled style, and hover color.
- `SocialIcon` renders one of the supported network marks. `parseSocialProfile` validates HTTPS URLs against the selected network before a profile is displayed.
- `SocialProfileLink` renders a real merchant profile link and omits invalid URLs.
- `PaymentMethodIcons` only renders brands passed in `enabledBrands`. Callers must derive that list from the live payment configuration; it intentionally has no default brands.
- `SimpleBrandIcon` is the shared local SVG renderer for brand paths included in `simple-icons`.

The icon components render inline SVG during server rendering and do not request icon assets from external hosts. Use existing product photography, theme illustrations, and merchant logos as-is; this layer is for interface and service icons.
