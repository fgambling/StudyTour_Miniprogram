<template>
  <view class="page">

    <!-- ═══════════ 登录 ═══════════ -->
    <view v-if="isRegistered" class="login">
      <!-- 装饰：右上角柔光晕 -->
      <view class="glow" />

      <!-- 状态栏占位 -->
      <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />

      <!-- 顶部品牌名 -->
      <view class="brand-row">
        <view class="brand-mark" />
        <text class="brand-name">研学小程序</text>
      </view>

      <!-- 主标题区 -->
      <view class="hero">
        <text class="hero-light">Hello.</text>
        <text class="hero-bold">欢迎登录</text>
        <text class="hero-desc">开启你的研学旅程</text>
      </view>

      <!-- 操作区 -->
      <view class="actions">
        <view class="field-group">
          <view class="login-field">
            <text class="login-label">手机号</text>
            <input class="login-input" v-model="loginForm.phone" type="number" placeholder="请输入手机号" placeholder-class="ph" />
          </view>
          <view class="login-field">
            <text class="login-label">密码</text>
            <input class="login-input" v-model="loginForm.password" password placeholder="请输入密码" placeholder-class="ph" />
          </view>
        </view>

        <button class="btn-primary" @click="handleLogin" :loading="loading">登录</button>

        <view class="reg-link" @click="isRegistered = false">
          <text class="reg-link-plain">还没有账号？</text>
          <text class="reg-link-strong">立即注册</text>
          <text class="reg-link-arrow">→</text>
        </view>
      </view>

      <!-- 底部协议 -->
      <view class="footer">
        <view class="footer-divider" />
        <text class="footer-text">登录即代表同意《用户协议》和《隐私政策》</text>
      </view>
    </view>

    <!-- ═══════════ 注册 ═══════════ -->
    <view v-else class="register">
      <!-- 状态栏占位 -->
      <view class="status-bar" :style="{ height: statusBarHeight + 'px' }" />

      <!-- 顶部导航 -->
      <view class="reg-nav">
        <view class="reg-nav-back-btn" @click="isRegistered = true">
          <text class="reg-nav-back-icon">←</text>
        </view>
        <text class="reg-nav-title">创建账号</text>
      </view>

      <scroll-view scroll-y class="reg-scroll">

        <!-- 副标题描述 -->
        <view class="reg-hero">
          <text class="reg-hero-desc">填写以下信息，审核通过后即可登录</text>
        </view>

        <!-- 分组表单 -->
        <view class="group-block" v-for="g in fieldGroups" :key="g.title">
          <view class="group-header">
            <view class="group-bar" />
            <text class="group-title">{{ g.title }}</text>
          </view>

          <view class="group-card">
            <view class="field" v-for="f in g.fields" :key="f.key">
              <view class="field-row">
                <text class="field-label">{{ f.label }}<text v-if="f.required" class="req"> *</text></text>
              </view>
              <input
                class="field-input"
                v-model="form[f.key]"
                :placeholder="f.placeholder"
                :password="f.key === 'password'"
                :type="f.type || 'text'"
                placeholder-class="ph"
              />
            </view>
          </view>
        </view>

        <!-- 提交 -->
        <view class="reg-submit-area">
          <button class="btn-primary" @click="handleRegister" :loading="loading">提交注册</button>
          <view class="reg-hint">
            <text class="reg-hint-dot">●</text>
            <text class="reg-hint-text">注册后需等待管理员审核</text>
          </view>
        </view>
      </scroll-view>
    </view>

  </view>
</template>

<script>
import { post } from '@/utils/request.js'

export default {
  data() {
    return {
      isRegistered: true,
      loading: false,
      statusBarHeight: 0,
      loginForm: { phone: '', password: '' },
      form: { realName: '', department: '', workNumber: '', phone: '', email: '', password: '' },
      fieldGroups: [
        {
          title: '基本信息',
          fields: [
            { key: 'realName',   label: '真实姓名', placeholder: '请输入真实姓名', required: true },
            { key: 'department', label: '部门',     placeholder: '请输入所在部门' },
            { key: 'workNumber', label: '工号',     placeholder: '请输入工号' },
          ]
        },
        {
          title: '联系方式',
          fields: [
            { key: 'phone', label: '手机号', placeholder: '请输入手机号', required: true, type: 'number' },
            { key: 'email', label: '邮箱',   placeholder: '请输入邮箱' },
          ]
        },
        {
          title: '账号安全',
          fields: [
            { key: 'password', label: '密码', placeholder: '设置登录密码（不少于 6 位）', required: true },
          ]
        }
      ]
    }
  },
  onLoad() {
    const info = uni.getSystemInfoSync()
    this.statusBarHeight = info.statusBarHeight || 0
    const token = uni.getStorageSync('token')
    if (token) uni.switchTab({ url: '/pages/home/index' })
  },
  methods: {
    async handleLogin() {
      const { phone, password } = this.loginForm
      if (!phone || !password) {
        return uni.showToast({ title: '请输入手机号和密码', icon: 'none' })
      }
      this.loading = true
      try {
        const res = await post('/api/auth/login', { phone, password })
        uni.setStorageSync('token', res.data.token)
        uni.setStorageSync('userInfo', JSON.stringify(res.data.user))
        uni.switchTab({ url: '/pages/home/index' })
      } catch (e) {
        const msg = e?.message || '登录失败'
        uni.showToast({ title: msg, icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    async handleRegister() {
      const { realName, phone, password } = this.form
      if (!realName || !phone || !password) {
        return uni.showToast({ title: '请填写必填信息', icon: 'none' })
      }
      this.loading = true
      try {
        const loginRes = await new Promise((resolve, reject) =>
          uni.login({ success: resolve, fail: reject })
        )
        await post('/api/auth/register', { ...this.form, openId: loginRes.code })
        uni.showToast({ title: '注册成功，等待审核', icon: 'success' })
        this.isRegistered = true
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style>
/* ═══════════ 公共 ═══════════ */
.page {
  min-height: 100vh;
  background: #fff;
}

/* ═══════════ 登录 ═══════════ */
.login {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 56rpx;
  box-sizing: border-box;
  overflow: hidden;
}

/* 右上角柔光晕（唯一装饰） */
.glow {
  position: absolute;
  width: 600rpx;
  height: 600rpx;
  right: -240rpx;
  top: -240rpx;
  background: radial-gradient(circle, rgba(91,156,246,0.18) 0%, rgba(91,156,246,0) 70%);
  border-radius: 50%;
  pointer-events: none;
}

/* 状态栏占位 */
.status-bar {
  width: 100%;
  position: relative;
  z-index: 1;
}

/* 顶部品牌 */
.brand-row {
  display: flex;
  align-items: center;
  padding-top: 32rpx;
  position: relative;
  z-index: 1;
}
.brand-mark {
  width: 8rpx;
  height: 32rpx;
  background: #5B9CF6;
  border-radius: 4rpx;
  margin-right: 16rpx;
}
.brand-name {
  font-size: 28rpx;
  color: #111;
  font-weight: 600;
  letter-spacing: 4rpx;
}

/* 主标题 */
.hero {
  margin-top: 200rpx;
  position: relative;
  z-index: 1;
}
.hero-light {
  display: block;
  font-size: 56rpx;
  font-weight: 300;
  color: #5B9CF6;
  line-height: 1.2;
  font-family: 'PingFang SC', -apple-system, sans-serif;
  letter-spacing: 2rpx;
}
.hero-bold {
  display: block;
  font-size: 76rpx;
  font-weight: 700;
  color: #111;
  line-height: 1.2;
  margin-top: 8rpx;
  letter-spacing: 4rpx;
}
.hero-desc {
  display: block;
  font-size: 28rpx;
  color: #999;
  margin-top: 32rpx;
  letter-spacing: 2rpx;
}

/* 登录表单 */
.field-group {
  background: #f5f6fa;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 32rpx;
}
.login-field {
  padding: 20rpx 28rpx;
  border-bottom: 1rpx solid #eef0f5;
  display: flex;
  align-items: center;
}
.login-field:last-child { border-bottom: none; }
.login-label {
  font-size: 28rpx;
  color: #555;
  width: 110rpx;
  flex-shrink: 0;
}
.login-input {
  flex: 1;
  font-size: 28rpx;
  color: #111;
  height: 56rpx;
}

/* 按钮 + 注册链接 */
.actions {
  margin-top: auto;
  position: relative;
  z-index: 1;
}
.btn-primary {
  width: 100%;
  height: 104rpx;
  line-height: 104rpx;
  background: #5B9CF6;
  color: #fff;
  border-radius: 16rpx;
  font-size: 30rpx;
  font-weight: 600;
  letter-spacing: 4rpx;
  border: none;
  box-shadow: 0 12rpx 32rpx rgba(91,156,246,0.25);
}
.btn-primary:active {
  background: #1f2db0;
}

.reg-link {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 40rpx;
}
.reg-link-plain { font-size: 26rpx; color: #999; }
.reg-link-strong { font-size: 26rpx; color: #5B9CF6; font-weight: 600; margin-left: 8rpx; }
.reg-link-arrow { font-size: 26rpx; color: #5B9CF6; margin-left: 6rpx; font-weight: 600; }

/* 底部 */
.footer {
  margin-top: 60rpx;
  padding-bottom: 200rpx;
  position: relative;
  z-index: 1;
}
.footer-divider {
  width: 60rpx;
  height: 2rpx;
  background: #ddd;
  margin: 0 auto 24rpx;
}
.footer-text {
  display: block;
  text-align: center;
  font-size: 22rpx;
  color: #ccc;
  letter-spacing: 1rpx;
}

/* ═══════════ 注册 ═══════════ */
.register {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f6fa;
}

/* 顶部导航 */
.reg-nav {
  display: flex;
  align-items: center;
  padding: 16rpx 40rpx 8rpx;
  background: #f5f6fa;
}
.reg-nav-back-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background: #eef4ff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.reg-nav-back-icon {
  font-size: 32rpx;
  color: #5B9CF6;
  font-weight: 600;
  line-height: 1;
}
.reg-nav-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111;
  letter-spacing: 2rpx;
  margin-left: 24rpx;
}

/* 滚动区 */
.reg-scroll {
  flex: 1;
  padding: 0 40rpx 80rpx;
  position: relative;
  box-sizing: border-box;
}

/* 右上角柔光（与登录页一致） */
.reg-glow {
  position: absolute;
  width: 500rpx;
  height: 500rpx;
  right: -200rpx;
  top: -120rpx;
  background: radial-gradient(circle, rgba(91,156,246,0.10) 0%, rgba(91,156,246,0) 70%);
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
}

/* 主标题（呼应登录页风格） */
.reg-hero {
  padding: 8rpx 8rpx 20rpx;
  position: relative;
  z-index: 1;
}
.reg-hero-light {
  display: block;
  font-size: 44rpx;
  font-weight: 300;
  color: #5B9CF6;
  line-height: 1.2;
  letter-spacing: 2rpx;
}
.reg-hero-bold {
  display: block;
  font-size: 60rpx;
  font-weight: 700;
  color: #111;
  line-height: 1.2;
  margin-top: 6rpx;
  letter-spacing: 4rpx;
}
.reg-hero-desc {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 24rpx;
  line-height: 1.6;
  letter-spacing: 1rpx;
}

/* 分组块 */
.group-block {
  margin-bottom: 36rpx;
  position: relative;
  z-index: 1;
}
.group-header {
  display: flex;
  align-items: center;
  padding: 0 8rpx 20rpx;
}
.group-bar {
  width: 6rpx;
  height: 24rpx;
  background: #5B9CF6;
  border-radius: 3rpx;
  margin-right: 14rpx;
}
.group-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #555;
  letter-spacing: 2rpx;
}

/* 卡片容器 */
.group-card {
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 24rpx rgba(91,156,246,0.04);
}

/* 字段 */
.field {
  padding: 28rpx 32rpx 20rpx;
  border-bottom: 1rpx solid #f4f5f9;
  transition: background 0.2s;
}
.field:last-child { border-bottom: none; }

.field-row {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}
.field-label {
  font-size: 22rpx;
  color: #999;
  letter-spacing: 1rpx;
}
.req {
  color: #5B9CF6;
  font-weight: 600;
}

.field-input {
  width: 100%;
  font-size: 30rpx;
  color: #111;
  height: 56rpx;
  box-sizing: border-box;
}
.ph { color: #ccc; font-size: 28rpx; }

/* 提交区 */
.reg-submit-area {
  margin-top: 48rpx;
  position: relative;
  z-index: 1;
}
.reg-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 32rpx;
}
.reg-hint-dot {
  font-size: 16rpx;
  color: #5B9CF6;
  margin-right: 10rpx;
}
.reg-hint-text {
  font-size: 24rpx;
  color: #aaa;
  letter-spacing: 1rpx;
}
</style>
