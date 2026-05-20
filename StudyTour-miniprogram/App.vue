<script>
	export default {
		onLaunch: function() {
			const token = uni.getStorageSync('token')
			if (!token) {
				uni.reLaunch({ url: '/pages/login/index' })
			}
		},
		onShow: function() {},
		onHide: function() {}
	}
</script>

<style>
page {
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
	background-color: #f5f5f5;
	box-sizing: border-box;
}
button { border-radius: 12rpx; }
button::after { border: none; }
</style>
