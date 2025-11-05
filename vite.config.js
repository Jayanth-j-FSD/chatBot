import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'https://j5fbqlw4-5000.inc1.devtunnels.ms',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Add the required cookies
            proxyReq.setHeader('Cookie', '.Tunnels.Relay.WebForwarding.Cookies=CfDJ8Cs4yarcs6pKkdu0hlKHsZu5hcdTi2ww75_h0VIeVcgOHEacjrksojlTezLocwxYX0tTTyUosgcglHX0slXCv1SXjjHGZXKsjoFg7_WCFk8DMsF-M2MaBoVERFZiHqKFMxw0xJusa909u3BrR06ies0smHjKPcOB3UQm9VPVcYSr_8jpgz_Bh779XdYGbRAogU8btSsAZX-8ZrnF5iSQoq_FAX0Druvqx3VoDy1bTE4FoFv9R6Fz426BWZkaL0zom7JlS9E-nnwhieucoRwkI1De-Jz625DPzIoAbE7z1qRbLH8QGcSjiSZsCF9HXMGh0SnTT0L91OB4O1151z8YuQ8gNcN9GxzdWtzw5o623p_Yue10ys9H8N9TW8wBXa1H8QztCKE8bL4klmPGmx2jIULT5Sf3TkDcJVs5R6oWgiNNthQokNSMhx9yELlNSn5tiUtMT9hNy2XDrVxSmxUKh5_b0g4UBWR0yqd1qA1UlCirlmGtOtUdC0lX938lf5xNsjbhGyBx2XU11QA3IVv90-1mkCFwmSctL1fJSAbMagfoQ8NbgyKbHqfhXkVautRVOr0bCXheEH2X2-6Xb7_ThgavN13husYPl3LEcrA6BUTXh2HE5uHuE3_aohZTDhfXtD4mttx-OOCvkFG_lXGTQKAJV32fUuuu7YpZATmP2OXYJEHDC9qmmDZvzOfjo4bYSn8NqnJ0B7RqOKNLcDbGFuZIDgKzcp9GNrtjVKwBkodJc0BmQ0yNAmzsf42_80evK-WZvjPuLMG8Zofx_nR6S_FUJsqrp0R3gJ1e978B0Zv7bsPubW5Lf3XCaWHTj9-MS95LWkWHVvJnLkYwqHOfv7PqA2E6aKCXXwLmNc4T5HspdDZkGfJ27JdU2UvjEqfEkZrVPSZzP5bs3JhXFDRN9-RJhsngu8imrR16oafEVKhU; .Tunnels.Relay.WebForwarding.Cookies=CfDJ8Cs4yarcs6pKkdu0hlKHsZua6Fsgd_EEnruDBS4YKaK4bRnfqe08sNxyXqi5BvoV3y5Tun0bEKClvDPdBCSxaMy1atWknczmhOezdCOJ2g9Ion11N1wmEZASJQZM07htlxBnbOfD83eofG2hYK_EN35ZIob6UoxpwJ7YbajPQyiT0NvJkZVW8oJic7SrgwAQew5XJYFobhq_buETmuFwiiSDsS31xO1yS6AuPOpVYzYg1KC81dkXFe_6--a5kjBOE51qXInv80bqJO6uFaK4YPCUWkzm7nwDkoZfdnMqamzSqqyAd2v8ynGMUGVVIkwHMNXnzHoJvCPgtukQyvcdrdSCZJQzYjtJzIYDrXv3k1UtM6lVJrJnrHxono2pLYb47NFgR3Ifcu2xisg3BEO-loqrULYkXuG3-WjQAsgtw0CITQVXuSr45daCAQTJi-6wExNekxRkIVQtAH9OWJqOdS7jVvLD2FHwZ9AQ38htqMx7v8F8qam5PX7LPfW6h-W1HXC4_UrMEDbtkpYgSIJlWkaNmtKG7r8SV4xOSCHfZ4JxURtBJ2skSolF3sQvcvjKDt808GX_bdUzmP90UN9JyH_sl_NYbq9MM_8rcsP5oEE1JRoq9fpb_rtT5-Vc2n1UrKy8TjitzzVbmpUGoKUn7paODs04cgP9GYufur3CKxWho6CRbmos7aVL0Q-Lm7e2uFDnC0Tex94VLfFYixKpKYBPm_3ecNyRmCXx_FBmv190hqSHwEtqvW01KTfJXdXlZJ6Zw-k36ABhyF7AsCnWMCu4QwG56vpvjxn70U99E-XWLiOdVX5-ffAIPcpH0UxVHU7_PS23-pDuWAWy6FCmRD4uf0oldA4zx8Q1sYTnypBw2L93O3BDynzA28a5TzByVYuhsjX6fEarTlRffqE4vAgAwdNLjU0DB0T2h134CWUU');
          });
        }
      }
    }
  }
})
