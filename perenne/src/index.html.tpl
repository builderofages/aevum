<!-- Template, not a page. Placeholders are filled by scripts/build.py.
     Named .tpl deliberately: the repo's Validate workflow runs html5validator
     over every .html outside docs/, and a fragment full of unfilled placeholders fails. -->
<title>Perenne HQ</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Crect x=%274%27 y=%274%27 width=%2716%27 height=%2716%27 rx=%273%27 transform=%27rotate(45 12 12)%27 fill=%27%23042C53%27/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,500;1,600&family=JetBrains+Mono:wght@500&display=swap">
<style>
{{STYLES}}
</style>


<header><div class="wrap">
  <span class="brand">
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21V9.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M12 13.4C12 9.1 9.1 5.6 5.2 4.8 4.7 9.1 7.7 12.7 12 13.4Z" fill="currentColor"/>
      <path d="M12 13.4C12 9.1 14.9 5.6 18.8 4.8 19.3 9.1 16.3 12.7 12 13.4Z" fill="currentColor" opacity=".55"/>
    </svg>
    <span class="wm">Perenne</span>
  </span>
  <nav class="top" id="topnav"></nav>
  <span class="status"><span class="dot"></span>Pre-licence &middot; FL 2-15 in progress</span>
</div></header>

<main class="wrap">
  <section class="view" id="v-company"></section>
  <section class="view" id="v-cover"></section>
  <section class="view" id="v-states"></section>
  <section class="view" id="v-quote"></section>
  <section class="view" id="v-ledger"></section>
  <section class="view" id="v-licence"></section>
</main>

<footer><div class="wrap in">
  <span>Perenne &middot; independent life insurance &middot; Florida</span>
  <span>Licence pending &middot; no policy may be sold before appointment</span>
</div></footer>

<script>
{{DATA}}
{{APP}}
</script>
