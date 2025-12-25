/**
 * Standardized styling patterns based on Choose page design
 * These constants ensure consistent visual presentation across all pages
 * 
 * ANIMATION TIMING STANDARDS:
 * - Fast transitions (200ms): Immediate feedback elements (buttons, form inputs)
 * - Standard transitions (300ms): Most UI elements (cards, links, hover effects)
 * - Slow transitions (500ms): Page-level changes, large animations
 * - Entrance animations (500ms): Card and component entrance animations
 * - Page entrance (700ms): Full page content entrance animations
 * 
 * EASING STANDARDS:
 * - ease-out: Standard easing for most animations
 * - cubic-bezier(0.16, 1, 0.3, 1): Smooth easing for entrance animations
 * - cubic-bezier(0.68, -0.55, 0.265, 1.55): Bounce easing for playful interactions
 */

// Color palette from Choose page
export const COLOR_PALETTE = {
  // Primary colors
  primary: {
    50: "bg-blue-50",
    100: "bg-blue-100", 
    600: "bg-blue-600",
    700: "bg-blue-700",
  },
  
  // Text colors
  text: {
    primary: "text-gray-800",
    secondary: "text-gray-600", 
    tertiary: "text-gray-500",
    white: "text-white",
    blue: "text-blue-600",
    blueHover: "text-blue-700",
  },
  
  // Background colors
  background: {
    page: "bg-gray-50",
    card: "bg-white",
    input: "bg-white",
  },
  
  // Border colors
  border: {
    default: "border-gray-200",
    transparent: "border-transparent",
    focus: "border-blue-500",
  },
} as const;

export const CARD_STYLES = {
  // Base card styling from Choose page with standardized transitions
  base: "bg-white p-8 rounded-2xl shadow-sm border border-transparent hover:-translate-y-1 hover:shadow-lg",
  
  // Standardized transition timing for all cards
  transitions: "transition-all duration-300",
  
  // Animation classes for card entrance (matches Choose page exactly)
  animation: "animate-in zoom-in-95 duration-500",
  
  // Group hover effects for interactive cards
  group: "group cursor-pointer",
  
  // Hover effects for card borders (used with specific colors)
  hoverBorder: {
    blue: "hover:border-blue-200",
    green: "hover:border-green-200",
    orange: "hover:border-orange-200",
    purple: "hover:border-purple-200",
    gray: "hover:border-gray-200",
  },
  
  // Hover shadow effects (used with specific colors)
  hoverShadow: {
    blue: "hover:shadow-blue-100",
    green: "hover:shadow-green-100",
    orange: "hover:shadow-orange-100",
    purple: "hover:shadow-purple-100",
    gray: "hover:shadow-gray-100",
  },
} as const;

export const LAYOUT_STYLES = {
  // Page container styling from Choose page
  pageContainer: "min-h-[calc(100vh-64px)] py-16 px-4 bg-gray-50",
  
  // Content container max-width - standardized to Choose page
  contentContainer: "max-w-6xl mx-auto",
  
  // Alternative content container for wider layouts (like Index page sections)
  contentContainerWide: "max-w-7xl mx-auto",
  
  // Grid layout for cards - matches Choose page exactly
  cardGrid: "grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto",
  
  // Alternative card grid for wider layouts
  cardGridWide: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8",
  
  // Section spacing
  sectionSpacing: "mb-16",
  
  // Responsive section spacing
  sectionSpacingLarge: "mb-24",
  
  // Container padding for sections
  sectionPadding: "py-24",
  
  // Responsive breakpoints for consistent grid layouts
  responsiveGrid: {
    // Standard 2-column grid
    twoColumn: "grid grid-cols-1 md:grid-cols-2 gap-8",
    // Standard 3-column grid  
    threeColumn: "grid grid-cols-1 md:grid-cols-3 gap-8",
    // Standard 4-column grid
    fourColumn: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8",
  },
  
  // Standard spacing patterns
  spacing: {
    // Consistent padding for page sections
    pagePadding: "px-4 sm:px-6 lg:px-8",
    // Consistent vertical spacing
    verticalSpacing: "py-16",
    // Large vertical spacing for major sections
    verticalSpacingLarge: "py-24",
  },
} as const;

export const TYPOGRAPHY_STYLES = {
  // Page title styling from Choose page
  pageTitle: "text-3xl md:text-4xl font-bold text-gray-800 mb-4",
  
  // Page subtitle styling
  pageSubtitle: "text-lg text-gray-600",
  
  // Card title styling with standardized transitions
  cardTitle: "text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors duration-300",
  
  // Card description styling
  cardDescription: "text-gray-500 text-sm leading-relaxed",
  
  // Section heading styling
  sectionHeading: "text-lg font-semibold text-gray-900 mb-3",
  
  // Form label styling
  formLabel: "block text-sm font-medium text-gray-700 mb-1",
  
  // Error text styling
  errorText: "text-red-500 text-xs mt-1",
  
  // Link styling with standardized transitions
  link: "text-blue-600 hover:text-blue-800 transition-colors duration-300",
  
  // Price styling
  price: "text-2xl font-bold text-blue-600",
  
  // Large price styling
  priceXL: "text-3xl font-bold text-blue-600",
} as const;

export const BUTTON_STYLES = {
  // Primary button styling from Choose page with standardized transitions
  primary: "inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:-translate-y-1 hover:shadow-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300",
  
  // Secondary button styling with standardized transitions
  secondary: "inline-flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-300",
  
  // Action button styling (for cards) with standardized transitions
  action: "flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300",
  
  // Edit button styling with standardized transitions
  edit: "flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 hover:-translate-y-0.5 hover:shadow-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-300",
  
  // Delete button styling with standardized transitions
  delete: "flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 hover:-translate-y-0.5 hover:shadow-md text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-300",
  
  // Form submit button styling with standardized transitions
  submit: "w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 hover:-translate-y-1 hover:shadow-lg flex justify-center items-center font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300",
  
  // Back/navigation button styling with standardized transitions
  back: "flex items-center gap-2 text-gray-600 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md p-2 font-medium transition-colors duration-300",
  
  // Link button styling with standardized transitions
  linkButton: "inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:-translate-y-1 hover:shadow-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300",
  
  // Menu button styling with standardized transitions
  menu: "p-2 rounded-full text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300",
  
  // Menu item styling with standardized transitions
  menuItem: "flex items-center w-full px-4 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-inset transition-colors duration-300",
  
  // Menu item danger styling with standardized transitions
  menuItemDanger: "flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-inset transition-colors duration-300",
} as const;

// Standardized animation timing and transitions based on Choose page patterns
export const ANIMATION_STYLES = {
  // Entrance animations with consistent timing
  entrance: (index: number) => ({ animationDelay: `${index * 100}ms` }),
  
  // Page entrance animation (for main content)
  pageEntrance: "animate-in slide-in-from-bottom-4 duration-700",
  
  // Card entrance animation (matches Choose page)
  cardEntrance: "animate-in zoom-in-95 duration-500",
  
  // Hover transforms with standardized timing
  cardHover: "group-hover:scale-105 transition-transform duration-300",
  iconHover: "group-hover:scale-110 transition-transform duration-300",
  
  // Standard transitions for all interactive elements
  transitions: {
    // Fast transitions for immediate feedback (buttons, links)
    fast: "transition-all duration-200",
    // Standard transitions for most UI elements (cards, modals)
    standard: "transition-all duration-300", 
    // Slow transitions for page-level changes
    slow: "transition-all duration-500",
    // Color-only transitions for text and backgrounds
    colors: "transition-colors duration-300",
    // Transform-only transitions for hover effects
    transform: "transition-transform duration-300",
    // Shadow transitions for elevation changes
    shadow: "transition-shadow duration-300",
  },
  
  // Easing functions for consistent animation feel
  easing: {
    // Standard easing for most animations
    standard: "ease-out",
    // Smooth easing for entrance animations
    smooth: "cubic-bezier(0.16, 1, 0.3, 1)",
    // Bounce easing for playful interactions
    bounce: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
  },
  
  // Loading animations with consistent timing
  loading: {
    // Spinner animation
    spin: "animate-spin",
    // Pulse animation for loading states
    pulse: "animate-pulse",
    // Bounce animation for loading indicators
    bounce: "animate-bounce",
  },
  
  // Hover effects with standardized timing
  hover: {
    // Card lift effect (matches Choose page)
    lift: "hover:-translate-y-1 transition-all duration-300",
    // Button lift effect
    buttonLift: "hover:-translate-y-0.5 transition-all duration-300",
    // Scale effect for icons and small elements
    scale: "hover:scale-110 transition-transform duration-300",
    // Subtle scale for larger elements
    scaleSubtle: "hover:scale-105 transition-transform duration-300",
    // Shadow enhancement on hover
    shadow: "hover:shadow-lg transition-shadow duration-300",
    // Color transitions
    colorShift: "hover:text-blue-700 transition-colors duration-300",
  },
  
  // Focus animations for accessibility
  focus: {
    // Ring animation for focus states
    ring: "focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200",
    // Scale animation for focus
    scale: "focus:scale-105 transition-transform duration-200",
  },
  
  // Modal and overlay animations
  modal: {
    // Backdrop fade in
    backdropFadeIn: "animate-in fade-in duration-300",
    // Modal slide in from top
    slideInFromTop: "animate-in slide-in-from-top-2 duration-300",
    // Modal fade and scale in
    fadeScaleIn: "animate-in fade-in zoom-in-95 duration-300",
  },
  
  // Navigation animations
  navigation: {
    // Menu slide in
    menuSlideIn: "animate-in fade-in slide-in-from-top-2",
    // Page transition
    pageTransition: "transition-all duration-500",
  },
} as const;

// Form input styles consistent with Choose page patterns and standardized transitions
export const FORM_STYLES = {
  // Standard input styling with standardized transitions
  input: "w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-900 bg-white transition-all duration-300",
  
  // Input with error state and standardized transitions
  inputError: "w-full p-3 border border-red-500 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-gray-900 bg-white transition-all duration-300",
  
  // Select dropdown styling with standardized transitions
  select: "w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white text-gray-900 transition-all duration-300",
  
  // Textarea styling with standardized transitions
  textarea: "w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-900 bg-white resize-vertical transition-all duration-300",
  
  // Form container styling
  container: "bg-white p-8 rounded-2xl shadow-sm border border-gray-200",
} as const;

// Alert/notification styles
export const ALERT_STYLES = {
  // Error alert
  error: "mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center border border-red-200",
  
  // Success alert  
  success: "mb-4 p-3 bg-green-50 text-green-600 text-sm rounded-lg flex items-center border border-green-200",
  
  // Warning alert
  warning: "mb-4 p-3 bg-yellow-50 text-yellow-600 text-sm rounded-lg flex items-center border border-yellow-200",
  
  // Info alert
  info: "mb-4 p-3 bg-blue-50 text-blue-600 text-sm rounded-lg flex items-center border border-blue-200",
} as const;

// Accessibility and navigation patterns
export const ACCESSIBILITY_STYLES = {
  // Standard focus ring for interactive elements
  focusRing: "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
  
  // Focus ring for elements within colored backgrounds
  focusRingInset: "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-inset",
  
  // Focus ring for danger/red elements
  focusRingDanger: "focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2",
  
  // Screen reader only text
  srOnly: "sr-only",
  
  // Skip link styling (for keyboard navigation)
  skipLink: "absolute -top-40 left-6 bg-blue-600 text-white px-4 py-2 rounded-md z-50 focus:top-6 transition-all",
} as const;

// Navigation patterns with standardized transitions
export const NAVIGATION_STYLES = {
  // Breadcrumb navigation
  breadcrumb: "flex items-center gap-2 text-sm text-gray-600 mb-6",
  
  // Breadcrumb separator
  breadcrumbSeparator: "text-gray-400",
  
  // Breadcrumb link with standardized transitions
  breadcrumbLink: "hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded transition-colors duration-300",
  
  // Back button with standardized transitions
  backButton: "flex items-center gap-2 text-gray-600 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md p-2 font-medium transition-colors duration-300",
  
  // Tab navigation
  tabList: "flex border-b border-gray-200",
  
  // Tab item with standardized transitions
  tabItem: "px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 border-b-2 border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300",
  
  // Active tab item with standardized transitions
  tabItemActive: "px-4 py-2 text-sm font-medium text-blue-600 border-b-2 border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300",
} as const;

/**
 * Utility function to combine card styles with optional color theme and standardized transitions
 */
export const getCardClasses = (colorTheme?: keyof typeof CARD_STYLES.hoverBorder) => {
  const baseClasses = `${CARD_STYLES.base} ${CARD_STYLES.transitions} ${CARD_STYLES.group} ${CARD_STYLES.animation}`;
  
  if (colorTheme) {
    return `${baseClasses} ${CARD_STYLES.hoverBorder[colorTheme]} ${CARD_STYLES.hoverShadow[colorTheme]}`;
  }
  
  return baseClasses;
};

/**
 * Utility function to get standardized card classes for information sections with transitions
 */
export const getInfoCardClasses = () => {
  return `${CARD_STYLES.base} ${CARD_STYLES.transitions} ${CARD_STYLES.animation}`;
};