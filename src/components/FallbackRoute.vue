<template>
  <iframe v-if="src" class="src-iframe" :src="src" sandbox="allow-scripts allow-forms allow-popups" referrerpolicy="no-referrer"></iframe>
</template>
<script>
// Неизвестные пути: /src:<url> -> iframe внутри shell; иначе -> на главную.
export default {
  name: 'fallback-route',
  computed: {
    src() {
      const m = this.$route.fullPath.match(/^\/src:(.*)$/)
      const u = m ? m[1] : ''
      // только http(s): javascript:/data:/file: в iframe не пускаем
      return /^https?:\/\//i.test(u) ? u : ''
    },
  },
  created() {
    if (!this.src) this.$router.replace('/')
  },
}
</script>
<style scoped>
.src-iframe {
  width: 100%;
  height: 100%;
  border: none;
}
</style>
