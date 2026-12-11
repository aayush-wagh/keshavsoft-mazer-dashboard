// Drives the frosted app bar in layouts/master.html (styles: scss/layouts/_header.scss).
const header = document.querySelector("#main > .app-header")
const heading = document.querySelector("#main .page-heading")

if (header) {
  // Material only once content actually sits under the bar.
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 0)
  window.addEventListener("scroll", onScroll, { passive: true })
  onScroll()

  // Show the compact title once the large page heading has scrolled up behind the bar.
  if (heading && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => header.classList.toggle("show-title", !entry.isIntersecting), {
      rootMargin: `-${header.offsetHeight}px 0px 0px 0px`,
    }).observe(heading)
  }
}
