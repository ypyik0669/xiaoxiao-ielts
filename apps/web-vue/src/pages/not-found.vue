<template>
  <div class="page-shell not-found-page">
    <section class="card not-found-card">
      <span class="status-pill warning">404</span>
      <h1 class="page-title">页面不存在</h1>
      <p class="page-subtitle">这个地址没有对应的练习页面。返回首页继续今日任务。</p>
      <RouterLink class="btn" to="/">返回首页</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.not-found-card {
  display: flex;
  max-width: 560px;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
}
</style>
