"""Imprint Diamond — FastAPI application factory."""

from __future__ import annotations

import asyncio
import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from starlette.middleware.gzip import GZipMiddleware

from config.settings import settings

from app.i18n_middleware import register_i18n_middleware
from app.controllers import (
    admin_controller,
    api_controller,
    auth_controller,
    booking_controller,
    plugin_controller,
    share_controller,
    cms_admin_controller,
    htmx_controller,
    line_controller,
    notifications_controller,
    release_notes_controller,
    shop_controller,
    translations_admin_controller,
    web_controller,
)


log = logging.getLogger(__name__)

# blob: required for admin/CMS crop UI (URL.createObjectURL local previews).
# img-src: self + data/blob + known hosts (Supabase media, Google).
# googletagmanager / google-analytics: GTM (GTM-KD4FZ458) in public layouts.
HTML_CONTENT_SECURITY_POLICY = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' "
    "https://accounts.google.com https://www.google.com https://www.gstatic.com "
    "https://www.googletagmanager.com https://www.youtube.com "
    # Google Ads conversion tracking (gtag AW-*)
    "https://www.googleadservices.com https://googleads.g.doubleclick.net; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src 'self' https://fonts.gstatic.com data:; "
    "img-src 'self' data: blob: https://*.supabase.co "
    "https://www.google.com https://www.gstatic.com "
    "https://lh3.googleusercontent.com https://www.googletagmanager.com "
    "https://www.google-analytics.com https://*.google-analytics.com "
    "https://i.ytimg.com "
    "https://www.googleadservices.com https://googleads.g.doubleclick.net "
    "https://*.g.doubleclick.net https://ad.doubleclick.net; "
    "connect-src 'self' "
    "https://accounts.google.com https://oauth2.googleapis.com "
    "https://people.googleapis.com "
    "https://www.google.com https://www.gstatic.com "
    "https://www.googletagmanager.com https://www.google-analytics.com "
    "https://analytics.google.com https://*.google-analytics.com "
    "https://*.analytics.google.com "
    "https://www.googleadservices.com https://googleads.g.doubleclick.net "
    "https://pagead2.googlesyndication.com https://ad.doubleclick.net; "
    # 'self' required for CMS page-builder preview iframe (/p/{slug}?preview=1)
    # www.google.com / recaptcha.google.com required for reCAPTCHA v2 checkbox
    "frame-src 'self' https://www.google.com https://recaptcha.google.com "
    "https://accounts.google.com https://www.googletagmanager.com "
    "https://www.youtube.com https://www.youtube-nocookie.com "
    "https://td.doubleclick.net; "
    "form-action 'self'; "
    "frame-ancestors 'self'; object-src 'none'; base-uri 'self'"
)

HTML_PERMISSIONS_POLICY = (
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), "
    "interest-cohort=(), browsing-topics=()"
)


def _startup_banner() -> None:
    from app.database import database_target_label, get_connection, require_database_url

    api = settings.public_base_url
    label = "Diamond v3 on Render" if settings.is_render else "Diamond v3 local dev"
    dsn = require_database_url()
    print("")
    print(f"  {label}")
    print(f"  DB: {database_target_label(dsn)}")
    print(f"  Site (Jinja SSR): {api}/")
    print(f"  API: {api}/api/bot-gold")
    try:
        from app.content import summarize_testimonial_image_urls

        with get_connection() as conn, conn.cursor() as cur:
            cur.execute("select image_url from testimonials")
            stats = summarize_testimonial_image_urls(cur.fetchall() or [])
        print(
            "  Testimonials: "
            f"total={stats['total']} supabase={stats['supabase']} "
            f"static={stats['static']} empty={stats['empty']} other={stats['other']}"
        )
    except Exception:
        print("  Testimonials: (count unavailable)")
    if not settings.is_render:
        print("  Browse http://127.0.0.1:8080/ — Next not required")
    print("")


def _startup_seed_mode() -> str:
    mode = os.environ.get("STARTUP_SEED_MODE", "background").strip().lower()
    if mode not in {"background", "blocking", "off"}:
        log.warning("invalid STARTUP_SEED_MODE=%r; using background", mode)
        return "background"
    return mode


def _response_sets_cookie(response, cookie_name: str) -> bool:
    prefix = f"{cookie_name}=".encode()
    for name, value in response.raw_headers:
        if name.lower() == b"set-cookie" and value.startswith(prefix):
            return True
    return False


def _slide_max_age(claims) -> int | None:
    if not claims.remember:
        return None
    from datetime import datetime, timezone

    seconds = int((claims.exp - datetime.now(timezone.utc)).total_seconds())
    return max(seconds, 0)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    from app.admin_products import (
        ensure_product_chain_type_column,
        ensure_product_ear_clasp_price_column,
        ensure_product_length_weights_column,
        ensure_product_ring_size_config_column,
        ensure_product_sell_mode_columns,
        ensure_product_side_stone_total_column,
        ensure_product_variant_addon_price_column,
        purge_auto_stock_product_images,
    )
    from app.auth import ensure_google_id_column
    from app.totp import ensure_totp_columns
    from app.database import get_connection, get_transaction
    from app.cms_copy_slots import ensure_page_copy_slots_schema, seed_page_copy_slots
    from app.cms_media import ensure_cms_media_schema
    from app.cms_pages import ensure_cms_pages_schema
    from app.cms_seed import remove_legacy_seeded_pages
    from app.content import (
        ensure_banner_align_column,
        ensure_banner_mobile_column,
        ensure_banner_text_color_columns,
        ensure_journal_posts_schema,
        ensure_page_images_schema,
        ensure_testimonial_country_column,
    )
    from app.membership_config import ensure_membership_schema
    from app.orders import (
        ensure_collection_bottle_columns,
        ensure_order_status_timestamps_column,
        ensure_pickup_preferred_at_column,
    )
    from app.diamond_shapes import ensure_diamond_shapes_schema
    from app.product_categories import ensure_product_categories_schema
    from app.profile_schema import ensure_profile_address_columns
    from app.seed_catalog import seed_catalog_if_empty
    from app.seed_content import seed_content_if_empty

    _startup_banner()
    ensure_profile_address_columns()
    ensure_google_id_column()
    ensure_totp_columns()
    try:
        with get_connection() as conn, conn.cursor() as cur:
            ensure_order_status_timestamps_column(cur)
            ensure_pickup_preferred_at_column(cur)
            ensure_collection_bottle_columns(cur)
    except Exception:
        log.exception("ensure_order_status_timestamps_column failed")
    try:
        from app.controllers.admin_controller import _ensure_invite_schema

        with get_connection() as conn, conn.cursor() as cur:
            _ensure_invite_schema(cur)
    except Exception:
        log.exception("ensure_invite_schema failed")
    try:
        from app.spam_filter import ensure_spam_keywords_schema

        with get_connection() as conn, conn.cursor() as cur:
            ensure_spam_keywords_schema(cur)
    except Exception:
        log.exception("ensure_spam_keywords_schema failed")
    try:
        from app.site_visits import ensure_site_visits_schema

        with get_connection() as conn, conn.cursor() as cur:
            ensure_site_visits_schema(cur)
    except Exception:
        log.exception("ensure_site_visits_schema failed")
    try:
        from app.weekly_report import ensure_weekly_report_schema

        with get_connection() as conn, conn.cursor() as cur:
            ensure_weekly_report_schema(cur)
    except Exception:
        log.exception("ensure_weekly_report_schema failed")
    try:
        from app.consult_bookings import ensure_consult_bookings_schema

        with get_connection() as conn, conn.cursor() as cur:
            ensure_consult_bookings_schema(cur)
    except Exception:
        log.exception("ensure_consult_bookings_schema failed")
    try:
        from app.share_links import ensure_share_links_schema

        with get_connection() as conn, conn.cursor() as cur:
            ensure_share_links_schema(cur)
    except Exception:
        log.exception("ensure_share_links_schema failed")
    # Sell-mode / variant columns must not ride the silent try below — missing cols = product 500.
    try:
        with get_connection() as conn, conn.cursor() as cur:
            ensure_product_sell_mode_columns(cur)
            ensure_product_length_weights_column(cur)
            ensure_product_chain_type_column(cur)
            ensure_product_side_stone_total_column(cur)
            ensure_product_ear_clasp_price_column(cur)
            ensure_product_variant_addon_price_column(cur)
            ensure_product_ring_size_config_column(cur)
    except Exception:
        log.exception("ensure_product_sell_mode_columns failed")
    try:
        with get_transaction() as conn, conn.cursor() as cur:
            removed = purge_auto_stock_product_images(cur)
            if removed:
                log.info("purged %s auto shop-product image row(s) from product_images", removed)
    except Exception:
        log.exception("purge_auto_stock_product_images failed")
    try:
        with get_connection() as conn, conn.cursor() as cur:
            ensure_product_categories_schema(cur)
            ensure_diamond_shapes_schema(cur)
            ensure_membership_schema(cur)
            ensure_page_images_schema(cur)
            ensure_journal_posts_schema(cur)
            ensure_banner_mobile_column(cur)
            ensure_banner_align_column(cur)
            ensure_banner_text_color_columns(cur)
            ensure_testimonial_country_column(cur)
            from app.content import remap_legacy_testimonial_categories

            remapped = remap_legacy_testimonial_categories(cur)
            if remapped:
                log.info("startup: remapped %s legacy testimonial categories", remapped)
            ensure_cms_pages_schema(cur)
            ensure_page_copy_slots_schema(cur)
            ensure_cms_media_schema(cur)
            from app.cms_kv_store import ensure_cms_kv_schema

            ensure_cms_kv_schema(cur)
            seed_page_copy_slots(cur)
            remove_legacy_seeded_pages(cur)
        # Same work cms_admin_controller._ensure_all would redo on the first
        # admin requests (concurrently, under lock contention) — mark it done.
        from app.controllers.cms_admin_controller import mark_cms_schema_ready

        mark_cms_schema_ready()
    except Exception:
        log.exception("ensure content/cms/product_categories schema failed")
    try:
        with get_transaction() as conn, conn.cursor() as cur:
            from app.memorial_diamonds import ensure_memorial_diamond_products

            n = ensure_memorial_diamond_products(cur)
            if n:
                log.info("startup: seeded %s memorial diamond color product(s)", n)
    except Exception:
        log.exception("ensure_memorial_diamond_products failed")

    def seed_initial_content() -> None:
        from app.seed_catalog import seed_memorial_diamond_products

        seed_catalog_if_empty()
        seed_memorial_diamond_products()
        seed_content_if_empty()

    seed_task: asyncio.Task[None] | None = None
    seed_mode = _startup_seed_mode()
    if seed_mode == "blocking":
        seed_initial_content()
    elif seed_mode == "background":
        seed_task = asyncio.create_task(
            asyncio.to_thread(seed_initial_content),
            name="imprint-startup-seed",
        )

    # Warm the page caches in a worker thread once the app is up (never awaited
    # here, so it cannot delay listen). On by default on Render; set
    # WARM_PUBLIC_CACHES=1/0 to force it on/off elsewhere.
    warm_env = os.environ.get("WARM_PUBLIC_CACHES", "").strip().lower()
    warm_enabled = (warm_env in {"1", "true", "yes"}) or (
        settings.is_render and warm_env not in {"0", "false", "no"}
    )
    warm_task: asyncio.Task[None] | None = None
    if warm_enabled:
        from app.controllers.web_controller import warm_public_caches

        async def _warm() -> None:
            try:
                n = await asyncio.to_thread(warm_public_caches)
                log.info("startup: warmed %s page cache entries", n)
            except Exception:
                log.exception("page cache warm-up failed")

        warm_task = asyncio.create_task(_warm(), name="imprint-cache-warm")

    from app.gold_scrape_job import gold_scrape_loop

    # Background only — do not await this loop before listen (blocks
    # gunicorn notify). Work runs after the app is serving.
    gold_task = asyncio.create_task(gold_scrape_loop(), name="imprint-gold-scrape")
    # Featured-video channel sync is button-only (admin POST /featured-video/sync).
    # No background timer / lifespan refresh for the gallery.

    from app import site_visits

    visits_task = (
        asyncio.create_task(site_visits.flush_loop(), name="imprint-site-visits")
        if site_visits.enabled()
        else None
    )

    from app import weekly_report

    report_task = (
        asyncio.create_task(weekly_report.report_loop(), name="imprint-weekly-report")
        if weekly_report.enabled()
        else None
    )

    try:
        yield
    finally:
        gold_task.cancel()
        try:
            await gold_task
        except asyncio.CancelledError:
            pass
        if warm_task is not None and not warm_task.done():
            warm_task.cancel()
            try:
                await warm_task
            except asyncio.CancelledError:
                pass
        if report_task is not None:
            report_task.cancel()
            try:
                await report_task
            except asyncio.CancelledError:
                pass
        if visits_task is not None:
            visits_task.cancel()
            try:
                await visits_task
            except asyncio.CancelledError:
                pass
            await asyncio.to_thread(site_visits.flush)
        if seed_task is not None:
            await seed_task
        try:
            from app.database import close_pool

            close_pool()
        except Exception:
            log.exception("close_pool failed")


def create_app() -> FastAPI:
    application = FastAPI(
        title=settings.app_name,
        docs_url=settings.docs_url,
        redoc_url=settings.redoc_url,
        lifespan=lifespan,
    )
    # Added before GZip so the translation layer sees uncompressed pages.
    register_i18n_middleware(application)
    application.add_middleware(GZipMiddleware, minimum_size=1024, compresslevel=5)

    _CSRF_SAFE_METHODS = frozenset({"GET", "HEAD", "OPTIONS", "TRACE"})
    # Cookie-auth mutating routes. startswith so /api/cart covers cart-item + cart-checkout.
    _CSRF_PREFIXES = (
        "/api/auth/",
        "/htmx/",
        "/api/admin/",
        "/api/cart",
        "/api/order",
        "/api/coupon",
        "/api/favorites",
        "/api/notifications",
        "/api/pricing",
        "/api/v1/auth/",
        "/api/v1/admin/",
        "/api/v1/cart",
        "/api/v1/order",
        "/api/v1/coupon",
        "/api/v1/favorites",
        "/api/v1/notifications",
        "/api/v1/pricing",
    )

    @application.middleware("http")
    async def csrf_same_site_origin(request, call_next):
        """Reject cross-site Origin/Referer on cookie-auth mutating routes.

        Missing both Origin and Referer is allowed (TestClient / some HTMX);
        browsers send Origin on cross-site POSTs so mismatches still block CSRF.
        """
        if request.method not in _CSRF_SAFE_METHODS:
            path = request.url.path
            if any(path.startswith(prefix) for prefix in _CSRF_PREFIXES):
                from app.auth import same_site_origin
                from fastapi.responses import JSONResponse

                if not same_site_origin(request):
                    return JSONResponse(
                        status_code=403,
                        content={"error": "請求來源不被允許"},
                    )
        return await call_next(request)

    @application.middleware("http")
    async def session_touch(request, call_next):
        """Slide idle window by re-issuing iat when under 50% idle TTL remains."""
        response = await call_next(request)
        from app.auth import (
            COOKIE_NAME,
            reissue_session_token,
            session_needs_slide,
            set_session_cookie,
            verify_session_claims,
        )

        token = request.cookies.get(COOKIE_NAME)
        if not token:
            return response
        if _response_sets_cookie(response, COOKIE_NAME):
            return response
        claims = verify_session_claims(token)
        if not claims or not session_needs_slide(claims, request=request):
            return response
        set_session_cookie(
            response,
            reissue_session_token(claims),
            request,
            remember=claims.remember,
            is_admin=claims.role == "admin",
            max_age_seconds=_slide_max_age(claims),
        )
        return response

    @application.middleware("http")
    async def dev_static_fresh(request, call_next):
        """Cache policy for static subresources (+ local-dev 304 bypass).

        Lighthouse "Use efficient cache lifetimes" wants max-age ≥ 2592000 (30d)
        on cacheable CSS/JS/images/fonts/media. Versioned URLs (?v=) and CMS
        uploads get 1y + immutable; unversioned brand assets get 30d.
        HTML/API stay untouched here (no-store / short cache elsewhere).
        """
        path = request.url.path
        is_static = path.startswith(("/static/", "/js/", "/css/")) or path == "/favicon.svg"
        if not settings.is_render and is_static:
            request.scope["headers"] = [
                (name, value)
                for name, value in request.scope["headers"]
                if name.lower() not in (b"if-none-match", b"if-modified-since")
            ]
        response = await call_next(request)
        if is_static:
            if settings.is_render and response.status_code == 200:
                if request.url.query or path.startswith("/static/uploads/"):
                    # Fingerprinted / query-busted assets — safe for 1 year.
                    cache_control = "public, max-age=31536000, immutable"
                else:
                    # Unversioned (brand images, favicon, htmx.min.js). Rarely
                    # change (git-deploy). 30d meets Lighthouse threshold; use
                    # ?v= when an edit must bust immediately.
                    cache_control = "public, max-age=2592000, stale-while-revalidate=2592000"
                response.headers["Cache-Control"] = cache_control
            elif not settings.is_render:
                response.headers["Cache-Control"] = "no-store"
        return response

    @application.middleware("http")
    async def security_headers(request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        # Local dev only: allow framing so device-preview tools (VS Code
        # Mobile Preview, etc.) can embed the site. Render keeps the block.
        if settings.is_render:
            response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if request.url.scheme == "https" or settings.is_render:
            response.headers.setdefault(
                "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
            )
        # CSP on HTML documents only (not JSON/static). script-src keeps
        # 'unsafe-inline' because pages use inline handlers (onerror=…) that
        # can't be nonced piecemeal, but is still locked to an origin allowlist,
        # so injected external <script src=evil> is blocked. Allowed origins are
        # exactly what the site loads: Google Maps, Google
        # Fonts, YouTube embeds. frame-ancestors 'self' + object-src 'none' +
        # base-uri 'self' are the high-value additions.
        if response.headers.get("content-type", "").startswith("text/html"):
            csp = HTML_CONTENT_SECURITY_POLICY
            if not settings.is_render:
                csp = csp.replace("frame-ancestors 'self'", "frame-ancestors *")
            response.headers.setdefault("Content-Security-Policy", csp)
            response.headers.setdefault("Permissions-Policy", HTML_PERMISSIONS_POLICY)
        from app.robots_host import apply_x_robots_tag

        apply_x_robots_tag(request, response)
        return response

    @application.middleware("http")
    async def visit_counter(request, call_next):
        """Anonymous page-view count (in-memory only; flushed by a background task)."""
        response = await call_next(request)
        try:
            from app.site_visits import record_visit

            record_visit(request, response)
        except Exception:
            log.exception("record_visit failed")
        return response

    @application.middleware("http")
    async def onrender_to_public_host(request, call_next):
        """301 *.onrender.com page requests to PUBLIC_SITE_URL (outermost: no visit counted)."""
        from app.host_redirect import onrender_redirect_location

        location = onrender_redirect_location(
            request.headers.get("host"),
            request.method,
            request.url.path,
            request.url.query,
        )
        if location is not None:
            from fastapi.responses import RedirectResponse

            return RedirectResponse(url=location, status_code=301)
        return await call_next(request)

    # Legacy + versioned JSON mounts (public HTML is Jinja/HTMX, not JSON clients).
    application.include_router(api_controller.router, prefix="/api")
    application.include_router(auth_controller.router, prefix="/api")
    application.include_router(notifications_controller.router, prefix="/api")
    application.include_router(shop_controller.router, prefix="/api")
    application.include_router(admin_controller.router, prefix="/api")
    application.include_router(booking_controller.router, prefix="/api")
    application.include_router(booking_controller.public_router, prefix="/api")
    application.include_router(plugin_controller.router, prefix="/api")
    application.include_router(share_controller.router, prefix="/api")
    application.include_router(cms_admin_controller.router, prefix="/api")
    application.include_router(release_notes_controller.router, prefix="/api")
    application.include_router(translations_admin_controller.router, prefix="/api")

    from app.api.v1 import build_v1_router

    application.include_router(build_v1_router(), prefix="/api/v1")

    application.include_router(line_controller.router)

    # HTMX HTML partials (chrome / auth / cart / member).
    application.include_router(htmx_controller.router)

    # Public HTML via Jinja SSR; static + admin shell.
    web_controller.register_pages(application)
    web_controller.mount_static(application)
    return application

