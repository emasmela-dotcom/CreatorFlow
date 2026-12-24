import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Security Middleware
 * - Enforce HTTPS in production
 * - Add security headers
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // Force HTTPS in production
  const isLocal =
    request.nextUrl.hostname === 'localhost' || request.nextUrl.hostname === '127.0.0.1'

  if (process.env.NODE_ENV === 'production' && !isLocal) {
    const protocol = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol
    
    if (protocol !== 'https') {
      const httpsUrl = request.nextUrl.clone()
      httpsUrl.protocol = 'https'
      return NextResponse.redirect(httpsUrl, 301)
    }
  }

  // Security Headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()')

  // Strict Transport Security (HSTS) - only in production
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    )
  }

  // Content Security Policy - relaxed for development
  if (process.env.NODE_ENV === 'development') {
    // In development, allow all connections to localhost
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com https://connect.facebook.net",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' http://localhost:* http://127.0.0.1:* https://api.stripe.com https://*.stripe.com https://blob.vercel-storage.com https://*.vercel-storage.com https://www.google-analytics.com https://www.googletagmanager.com https://va.vercel-scripts.com https://www.facebook.com https://connect.facebook.net",
      "frame-src https://js.stripe.com https://hooks.stripe.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join('; ')
    response.headers.set('Content-Security-Policy', csp)
  } else {
    // Production CSP - allow Google Analytics and Vercel Analytics
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com https://connect.facebook.net",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://api.stripe.com https://*.stripe.com https://blob.vercel-storage.com https://*.vercel-storage.com https://www.google-analytics.com https://www.googletagmanager.com https://va.vercel-scripts.com https://www.facebook.com https://connect.facebook.net",
      "frame-src https://js.stripe.com https://hooks.stripe.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests"
    ].join('; ')
    response.headers.set('Content-Security-Policy', csp)
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}

