<template>
  <div>
    <header>
      <h1 class="text-xl font-bold">IELTS BandBoost</h1>
      <nav>
        <ul>
          <li><RouterLink to="/">首页</RouterLink></li>
          <li><RouterLink to="/diagnostic">诊断</RouterLink></li>
          <li><RouterLink to="/plan">计划</RouterLink></li>
          <li><RouterLink to="/listening">听力</RouterLink></li>
          <li><RouterLink to="/reading">阅读</RouterLink></li>
          <li><RouterLink to="/writing">写作</RouterLink></li>
          <li><RouterLink to="/speaking">口语</RouterLink></li>
          <li><RouterLink to="/review">复盘</RouterLink></li>
          <li><RouterLink to="/flashcards">闪卡</RouterLink></li>
          <li><RouterLink to="/coach">陪练</RouterLink></li>
        </ul>
      </nav>
    </header>
    <main>
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
// The root component sets up the persistent header and router view.  All
// pages are loaded lazily via Vue Router.  The navigation links are
// configured to correspond with the routes defined in `src/router/index.ts`.
</script>

<style scoped>
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}

nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

nav a.router-link-active {
  text-decoration: underline;
}
</style>
