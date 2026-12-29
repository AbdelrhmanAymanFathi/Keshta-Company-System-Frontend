<template>
  <div class="dashboard-shell flex min-h-screen h-dvh flex-col" :class="{ 'direction-rtl': isRTL }" :dir="isRTL ? 'rtl' : 'ltr'">
    <!-- Top horizontal navbar -->
    <header ref="dashboardHeader" :class="headerClasses">
      <div class="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <!-- Hamburger for mobile and overlay/drawer/reveal desktop layouts -->
        <Button
          variant="ghost"
          @click="toggleSidebar"
          :aria-label="$t('dashboard.toggleSidebar') || 'Toggle sidebar'"
          :class="[
            'p-2 theme-rounded hover:bg-white/12 dark:hover:bg-white/5 transition-all',
            showDesktopMenuToggle ? '' : 'sm:hidden'
          ]"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"></path>
          </svg>
        </Button>
        <!-- Brand -->
        <div class="flex shrink-0 items-center gap-2 sm:gap-3">
          <img
            src="../assets/logo.png"
            alt="Keshta Logo"
            class="dashboard-brand-logo h-11 w-auto shrink-0 sm:h-12 transition-transform duration-300"
          />
        </div>
        <Button
          variant="ghost"
          type="button"
          @click="toggleCompactNav"
          :aria-label="compactNavOpen ? $t('dashboard.closeTopNavigation') : $t('dashboard.openTopNavigation')"
          aria-controls="dashboard-primary-navigation"
          :aria-expanded="compactNavOpen"
          class="top-nav-toggle h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 dark:border-white/20 bg-white/10 dark:bg-white/5 p-2 theme-text-light transition-colors hover:bg-white/16 dark:hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </Button>
        <!-- Top menus (desktop) -->
        <VueDraggable
          v-model="menuOrder"
          id="dashboard-primary-navigation"
          tag="nav"
          :aria-label="$t('dashboard.primaryNavigation')"
          handle=".menu-drag-handle"
          draggable=".top-nav-item"
          :animation="150"
          :disabled="!editLayout"
          :class="[
            'top-nav-desktop ml-2 min-w-0 max-w-full flex-1 items-center gap-1 [&>.top-nav-item]:shrink-0',
            editLayout ? 'rounded-xl ring-2 ring-amber-400/60 dark:ring-amber-500/60 bg-white/5 dark:bg-white/10 px-2 py-1' : '',
            compactNavOpen ? 'top-nav-compact-open' : ''
          ]"
          @end="onLayoutEnd"
        >
          <Button variant="ghost" v-for="key in menuOrder" :key="key" @click="selectTop(key)"
            class="top-nav-item flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium transition-all duration-200 hover:shadow-md"
            :class="selectedTop === key ? 'top-nav-item-active shadow-md dark:shadow-slate-950/20' : 'hover:bg-white/10 dark:hover:bg-white/5 text-slate-200 dark:text-slate-300'"
            :aria-current="selectedTop === key ? 'page' : undefined">
            {{ $t('navbar.' + key) }}
            <span v-if="editLayout" @click.stop.prevent class="menu-drag-handle inline-flex cursor-grab opacity-70 hover:opacity-100" title="">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
            </span>
          </Button>
        </VueDraggable>
      </div>

      <!-- Right side: Language + User Avatar -->
      <div class="header-controls flex shrink-0 items-center gap-2 sm:gap-3">
        <!-- Edit menu layout -->
        <Button
          variant="ghost"
          @click="toggleEditLayout"
          :title="$t('dashboard.editLayout')"
          class="dashboard-layout-edit-toggle hidden h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 shadow-sm shadow-slate-950/10 sm:flex sm:h-10 sm:w-10"
          :class="[
            editLayout
              ? 'border-amber-300/60 bg-amber-400/20 text-amber-200'
              : 'border-white/15 bg-white/10 hover:bg-white/16 theme-text-light'
          ]"
        >
          <svg v-if="editLayout" class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
          <span v-if="layoutSaving" class="absolute -top-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-white bg-amber-400 animate-pulse"></span>
        </Button>
        <Button
          variant="ghost"
          v-if="editLayout"
          @click="resetLayout"
          :title="$t('dashboard.resetLayout')"
          class="dashboard-layout-edit-toggle dashboard-layout-reset-toggle relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-200 transition-all duration-200 hover:scale-105 hover:bg-white/16 shadow-sm shadow-slate-950/10 sm:h-10 sm:w-10"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
        </Button>

        <!-- Language Switcher -->
        <div
          class="flex items-center gap-1 rounded-xl border border-white/10 bg-white/10 p-1 shadow-md shadow-slate-950/10 backdrop-blur-sm transition-all duration-300 hover:bg-white/14 hover:shadow-lg"
          role="group"
          aria-label="Language switcher"
        >
          <Button
            variant="ghost"
            @click="switchLang('en')"
            :class="langBtnClass('en')"
            class="rounded-lg p-1 transition-all duration-200 hover:scale-110 focus:outline-none focus-visible:theme-input-focus focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900"
            aria-label="Switch to English"
          >
            <img src="/flags/us.png" alt="English" class="h-5 w-5 rounded sm:h-6 sm:w-6" />
          </Button>
          <Button
            variant="ghost"
            @click="switchLang('ar')"
            :class="langBtnClass('ar')"
            class="rounded-lg p-1 transition-all duration-200 hover:scale-110 focus:outline-none focus-visible:theme-input-focus focus-visible:ring-offset-1 focus-visible:ring-offset-slate-900"
            aria-label="التبديل إلى العربية"
          >
            <img src="/flags/eg.png" alt="العربية" class="h-5 w-5 rounded sm:h-6 sm:w-6" />
          </Button>
        </div>

        <!-- Notification Bell -->
        <div ref="notificationAnchor" class="relative shrink-0">
          <Button variant="ghost" @click="toggleNotificationMenu"
            :aria-label="$t('notifications.title') || 'Notifications'"
            class="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-sm transition-all duration-200 hover:bg-white/16 hover:scale-105 shadow-sm shadow-slate-950/10 sm:h-10 sm:w-10">
            <svg class="w-5 h-5 theme-text-light" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
            <span v-if="notificationStore.unreadCount > 0"
              class="absolute -top-1 -end-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none shadow-md shadow-red-500/40">
              {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
            </span>
          </Button>
          <!-- Notification Dropdown -->
          <Teleport to="body">
          <div v-if="notificationMenuOpen" ref="notificationPopup" :dir="isRTL ? 'rtl' : 'ltr'"
            class="fixed" :style="notificationPopupStyle">
            <div class="mx-auto w-full max-w-md sm:w-96 animate-fade-in rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 overflow-hidden">
              <div class="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <span class="text-sm font-semibold theme-text-primary">{{ $t('notifications.title') || 'Notifications' }}</span>
                <div class="flex items-center gap-2">
                  <Button variant="ghost" size="icon-sm" @click="notificationMenuOpen = false" :aria-label="$t('labels.close') || 'Close'" class="text-slate-400 hover:text-slate-600 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </Button>
                </div>
              </div>
              <div v-if="notifLoading && notifItems.length === 0" class="flex items-center justify-center py-8">
                <svg class="animate-spin h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
              <div v-else-if="notifItems.length === 0" class="flex flex-col items-center justify-center py-8 text-slate-400">
                <svg class="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
                <span class="text-sm">{{ $t('notifications.empty') || 'No notifications yet' }}</span>
              </div>
              <div v-else class="max-h-[60vh] sm:max-h-96 overflow-y-auto divide-y divide-slate-50">
                <div v-for="item in notifItems" :key="item.id"
                  @click="onNotifClick(item)"
                  class="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors duration-150"
                  :class="item.isRead ? 'hover:bg-slate-50' : 'bg-blue-50/40 hover:bg-blue-50/70'">
                  <div class="shrink-0 mt-0.5">
                    <div class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold"
                      :style="{ backgroundColor: typeColor(item.type) + '20', color: typeColor(item.type) }">
                      {{ typeAbbr(item.type) }}
                    </div>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm truncate" :class="item.isRead ? 'theme-text-primary' : 'font-semibold theme-text-primary'">
                      {{ item.title }}
                    </p>
                    <p class="text-xs text-slate-500 truncate mt-0.5">{{ item.message }}</p>
                    <NotificationChanges v-if="item.changes?.length" :changes="item.changes" :limit="3" />
                    <p class="text-[10px] text-slate-400 mt-1">{{ formatNotifDate(item.createdAt) }}</p>
                  </div>
                  <div v-if="!item.isRead" class="shrink-0 mt-2">
                    <div class="h-2 w-2 rounded-full bg-blue-500"></div>
                  </div>
                </div>
              </div>
              <div class="border-t border-slate-100 p-2 flex items-center gap-2">
                <Button variant="outline" @click="markAllRead" :disabled="notificationStore.unreadCount === 0 || markingAllRead"
                  style="color: var(--theme-primary); border-color: var(--theme-primary);"
                  class="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border bg-white px-3 py-2 text-sm font-medium transition-all hover:bg-slate-50 hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2 12.5l4.5 4.5L15 8.5M9.5 16.5l1 1L22 6" />
                  </svg>
                  {{ $t('notifications.markAllRead') || 'Mark all read' }}
                </Button>
                <Button as-child>
                  <router-link :to="{ name: 'notifications' }" @click="notificationMenuOpen = false"
                    class="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all hover:shadow-md active:scale-[0.97]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    {{ $t('notifications.viewAll') || 'View all notifications' }}
                  </router-link>
                </Button>
              </div>
            </div>
          </div>
          </Teleport>
        </div>

        <!-- User Avatar with Dropdown -->
        <div ref="userMenuAnchor" class="relative shrink-0">
          <Button variant="ghost" @click="toggleUserMenu" :aria-label="$t('dashboard.userMenu') || 'User menu'"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-sm font-semibold theme-text-light transition-all duration-200 hover:bg-white/16 hover:scale-105 shadow-sm shadow-slate-950/10 sm:h-10 sm:w-10 sm:text-lg">
            {{ userInitials }}
          </Button>
          <!-- User Dropdown Menu -->
          <Teleport to="body">
          <div v-if="userMenuOpen" ref="userMenuPopup" class="fixed" :dir="isRTL ? 'rtl' : 'ltr'" :style="userPopupStyle">
            <div class="min-w-[160px] animate-fade-in rounded-xl border border-slate-200 bg-white py-2 shadow-xl shadow-slate-200/60">
              <Button variant="ghost" @click="goToProfile(); userMenuOpen = false"
                class="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-3 theme-text-primary transition-colors duration-200">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 15c2.485 0 4.824.645 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {{ $t('profile.title') || 'Profile' }}
              </Button>
              <Button variant="ghost" @click="goToSettings(); userMenuOpen = false"
                class="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-3 theme-text-primary transition-colors duration-200">
                <WrenchScrewdriverIcon class="w-4 h-4" />
                {{ $t('settings') || 'Settings' }}
              </Button>
              <div
                @click="togglePresence()"
                role="menuitemcheckbox"
                :aria-checked="presenceEnabled"
                :aria-label="$t('profile.presenceToggleLabel') || 'Enable live presence'"
                class="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-3 theme-text-primary transition-colors duration-200 cursor-pointer"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                </svg>
                <span class="flex-1">{{ $t('profile.presenceTitle') || 'Live Presence' }}</span>
                <span
                  class="relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200"
                  :class="presenceEnabled ? 'bg-green-500' : 'bg-gray-300'"
                >
                  <span
                    class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200"
                    :class="presenceEnabled ? 'start-0.5' : 'end-0.5'"
                  ></span>
                </span>
              </div>
              <div
                @click="toggleColorMode()"
                role="menuitemcheckbox"
                :aria-checked="isDarkMode"
                :aria-label="$t('profile.darkModeLabel') || 'Dark mode'"
                class="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-3 theme-text-primary transition-colors duration-200 cursor-pointer"
              >
                <svg v-if="!isDarkMode" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"
                    d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="4" stroke-width="1.8" />
                  <path stroke-linecap="round" stroke-width="1.8"
                    d="M12 2v2m0 16v2m10-10h-2M4 12H2m15.07-7.07l-1.41 1.41M8.34 15.66l-1.41 1.41m0-10.48l1.41 1.41m7.32 7.32l1.41 1.41" />
                </svg>
                <span class="flex-1">{{ $t('profile.darkModeLabel') || 'Dark mode' }}</span>
                <span
                  class="relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200"
                  :class="isDarkMode ? 'bg-green-500' : 'bg-gray-300'"
                >
                  <span
                    class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200"
                    :class="isDarkMode ? 'start-0.5' : 'end-0.5'"
                  ></span>
                </span>
              </div>
              <Button variant="ghost" @click="showLogoutDialog = true; userMenuOpen = false"
                class="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-3 theme-text-primary transition-colors duration-200">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1">
                  </path>
                </svg>
                {{ $t('labels.logout') }}
              </Button>
            </div>
          </div>
          </Teleport>
        </div>
      </div>
    </header>

    <div v-if="isHorizontal" class="border-b border-slate-200 bg-slate-50 px-3 py-2 sm:px-4 lg:px-6">
      <VueDraggable
        v-model="currentModuleOrder"
        handle=".menu-drag-handle"
        draggable=".horiz-nav-item"
        :animation="150"
        :disabled="!editLayout"
        class="flex flex-wrap items-center gap-2"
        @end="onLayoutEnd"
      >
        <span v-for="item in filteredVerticalMenu" :key="item.routeName" class="horiz-nav-item inline-flex items-center gap-1">
          <Button
            variant="ghost"
            @click="selectVertical(item.routeName)"
            :class="[
              'rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-200 hover:shadow-md hover:scale-[1.02]',
              currentRouteName === item.routeName ? 'theme-sidebar-item-active' : 'theme-sidebar-item'
            ]"
          >
            {{ $t(item.label) }}
          </Button>
          <span v-if="editLayout" class="menu-drag-handle cursor-grab text-slate-500 opacity-70 hover:opacity-100">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
          </span>
        </span>
      </VueDraggable>
    </div>

    <div class="layout-shell">
      <!-- Sidebar -->
      <aside
        v-if="!isHorizontal && $route?.meta?.module !== 'notifications'"
        role="navigation"
        :class="asideClasses"
        @mouseenter="sidebarHovered = true"
        @mouseleave="sidebarHovered = false"
      >
        <!-- Desktop Brand + Collapse -->
        <div class="mb-4 hidden items-center justify-between sm:flex">
          <div class="flex items-center gap-3">
            <!-- Logo visible only when collapsed -->
            <!-- <div v-if="effectiveCollapsed" class="w-9 h-9 rounded-md overflow-hidden">
              <img src="../../assets/logo.png" alt="Keshta Logo" class="w-full h-full object-cover">
            </div> -->
            <!-- App name visible only when expanded -->
            <transition name="sidebar-label">
              <div v-if="showSidebarLabels" class="sidebar-label-text font-semibold text-base lg:text-lg theme-text-secondary">
                {{ $t('appName') }}
              </div>
            </transition>
          </div>
          <Button v-if="showCollapseControl" variant="ghost" size="icon" @click="toggleCollapsed" :aria-label="$t('dashboard.toggleSidebar') || 'Toggle sidebar'" class="theme-sidebar-collapse-btn theme-rounded p-2 sm:p-3 hover:scale-105 transition-all duration-200">
            <!-- English: collapse left, expand right | Arabic: collapse right, expand left -->
            <svg v-if="!effectiveCollapsed" class="w-5 h-5 theme-accent-strong" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" :style="{ transform: isRTL ? 'scaleX(-1)' : 'scaleX(1)' }">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
            <svg v-else class="w-5 h-5 theme-accent-strong" viewBox="0 0 24 24" fill="none" stroke="currentColor" :style="{ transform: isRTL ? 'scaleX(-1)' : 'scaleX(1)' }">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </Button>
        </div>

        <!-- Mobile Header -->
        <div v-if="isMobile" class="mb-4 flex items-center justify-between md:hidden">
          <div class="flex min-w-0 items-center gap-3">
            <div class="w-9 h-9 rounded-md overflow-hidden shadow-md">
              <img src="../assets/logo.png" alt="Keshta Logo" class="w-full h-full object-cover transition-transform duration-300 hover:scale-110">
            </div>
            <div class="truncate font-semibold text-base">{{ $t('appName') }}</div>
          </div>
          <Button variant="ghost" size="icon" @click="toggleSidebar" :aria-label="$t('dashboard.closeSidebar') || 'Close sidebar'" class="theme-sidebar-collapse-btn p-2 rounded-lg hover:scale-105 transition-all duration-200">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        <!-- Mobile Top Menu -->
        <div v-if="isMobile" class="mb-4 space-y-1 md:hidden">
          <VueDraggable
            v-model="menuOrder"
            handle=".menu-drag-handle"
            draggable=".mobile-top-item"
            :animation="150"
            :disabled="!editLayout"
            tag="div"
            class="space-y-1"
            @end="onLayoutEnd"
          >
            <div v-for="key in menuOrder" :key="key" class="mobile-top-item flex items-center gap-2">
              <Button variant="ghost" @click="selectTop(key)"
                :class="['w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition-all duration-200 hover:scale-105', selectedTop === key ? 'theme-sidebar-item-active' : 'theme-sidebar-item']">
                {{ $t('navbar.' + key) }}
              </Button>
              <span v-if="editLayout" class="menu-drag-handle cursor-grab opacity-70 hover:opacity-100">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
              </span>
            </div>
          </VueDraggable>
          <Button
            v-if="editLayout"
            variant="ghost"
            @click="resetLayout"
            class="w-full justify-start gap-2 rounded-xl px-3 py-2 text-sm theme-sidebar-item"
          >
            <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            {{ $t('dashboard.resetLayout') }}
          </Button>
        </div>

        <!-- Vertical Menu -->
        <VueDraggable
          v-model="currentModuleOrder"
          handle=".menu-drag-handle"
          draggable=".vertical-item"
          :animation="150"
          :disabled="!editLayout || selectedTop === ''"
          tag="ul"
          class="space-y-2.5"
          @end="onLayoutEnd"
        >
          <li v-for="item in filteredVerticalMenu" :key="item.name" class="vertical-item">
            <Button
              variant="ghost"
              @click="selectVertical(item.routeName)"
              :title="effectiveCollapsed ? $t(item.label) : undefined"
              :class="['sidebar-link group flex w-full items-center justify-start gap-3 theme-rounded px-3 py-2.5 transition-all duration-200 hover:scale-[1.02] hover:shadow-md sm:px-4 sm:py-1.5', item.routeName === 'admin-reports-list' ? (isReportsListActive ? 'sidebar-link-active theme-sidebar-item-active' : 'theme-sidebar-item') : (currentRouteName === item.routeName ? 'sidebar-link-active theme-sidebar-item-active' : 'theme-sidebar-item'), effectiveCollapsed ? 'sidebar-link-collapsed justify-center px-2.5 py-2.5' : '']">
              <div
                class="sidebar-link-icon theme-sidebar-icon flex h-9 w-9 flex-shrink-0 items-center justify-center theme-rounded transition-all duration-200"
                :class="(item.routeName === 'admin-reports-list' ? isReportsListActive : currentRouteName === item.routeName) ? 'scale-110' : ''"
              >
                <component :is="menuIconComponent(item.name)" class="h-5 w-5" />
              </div>
              <span v-if="showSidebarLabels" class="sidebar-label-text truncate text-sm font-medium">
                {{ $t(item.label) }}
              </span>
              <span v-if="editLayout" @click.stop.prevent class="menu-drag-handle cursor-grab opacity-70 hover:opacity-100 ml-auto">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>
              </span>
            </Button>
          </li>
        </VueDraggable>
          <!-- Transport module: show dynamic reports inline under the transport menu -->
          <li v-if="reportsForModule && reportsForModule.length" class="mt-2">
            <h4 v-if="showSidebarLabels" class="sidebar-label-text px-4 text-xs uppercase theme-text-muted tracking-wide mt-4 m:px-5 sm:py-3">{{ $t('reports.moduleReports') || 'Reports' }}</h4>
            <ul class=" space-y-2 ">
              <li v-for="r in reportsForModule" :key="r.id">
                <Button
                  variant="ghost"
                  @click="openReport(r.id)"
                  :title="effectiveCollapsed ? ($i18n.locale === 'ar' ? (r.arTitle || r.title) : (r.title || r.arTitle)) : undefined"
                  :class="['sidebar-link group flex w-full items-center justify-start gap-3 theme-rounded px-3 py-2.5 transition-all duration-200 hover:scale-[1.02] hover:shadow-md sm:px-4 sm:py-3', isDynamicReportActive(r) ? 'sidebar-link-active theme-sidebar-item-active' : 'theme-sidebar-item', effectiveCollapsed ? 'sidebar-link-collapsed justify-center px-2.5 py-2.5' : '']">
                  <div
                    class="sidebar-link-icon theme-sidebar-icon flex h-9 w-9 items-center justify-center theme-rounded transition-all duration-200"
                    :class="isDynamicReportActive(r) ? 'scale-110' : ''"
                  >
                    <DocumentTextIcon class="h-5 w-6" />
                  </div>
                  <span v-if="showSidebarLabels" class="sidebar-label-text truncate text-sm font-medium">{{ $i18n.locale === 'ar' ? (r.arTitle || r.title) : (r.title || r.arTitle) }}</span>
                </Button>
              </li>
            </ul>
          </li>

        
      </aside>

      <div
        v-if="showSidebarOverlay"
        class="layout-backdrop"
        role="presentation"
        aria-hidden="true"
        @click="toggleSidebar"
      />

      <!-- Main Content -->
      <main :class="mainClasses">
        <!-- <h2 class="text-2xl font-semibold mb-6 theme-text-primary">{{ $t(currentLabel) }}</h2> -->
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in" appear>
            <div :key="routeViewKey" class="w-full">
              <component
                :is="Component"
                @navigate-report="navigateToReport"
                @navigate-statement="navigateToStatement"
              />
            </div>
          </transition>
        </router-view>
      </main>
    </div>

    <!-- Logout Dialog -->
    <AuthLogout v-if="showLogoutDialog" @cancel="showLogoutDialog = false" @logout-success="handleLogoutSuccess" />

    <!-- Live cursors of other users on the same page/record -->
    <PresenceCursors :members="presenceMembers" />
  </div>
</template>

<script>
import AuthLogout from '@/components/auth/Logout.vue'
import { ThemeIcon } from '@acme/icon-packs'
import { computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useRouter } from 'vue-router'
import { usePresence } from '@/composables/usePresence'
import { presenceEnabled, savePresenceSettings } from '@/composables/usePresenceSettings'
import PresenceCursors from '@/components/shared/PresenceCursors.vue'
import { getReportDefs, getNotifications, markNotificationRead, markAllNotificationsRead, getUserPreference, saveUserPreference } from '@/api'
import { DocumentTextIcon, WrenchScrewdriverIcon } from '@acme/icon-packs/legacy'
import { iconRevision, getMenuIcon } from '@acme/icon-packs'
import { themeRevision, loadTheme } from '@acme/theme-engine'
import { colorMode, setColorMode } from '@/utils/colorMode'
import { useNotificationStore } from '@/stores/useNotificationStore'
import { resolveNotificationRoute } from '@/utils/notificationRouting'
import { VueDraggable } from 'vue-draggable-plus'
import NotificationChanges from '@/components/shared/NotificationChanges.vue'
import { Button } from '@/components/ui/button'
import { usePermissions } from '@/permissions/usePermissions'
import { permissionKeyForRoute } from '@/permissions/registry'
import {
  getSidebarAsideClasses,
  shouldShowBackdrop,
  resolveEffectiveCollapsed,
  shouldShowSidebarLabels,
  startsClosedOnDesktop,
  showDesktopToggle,
  showCollapseControl,
  isSidebarCollapsedByDefault,
  lockBodyScroll
} from '@acme/layout-engine'

// Presence rooms are per actual page (route), not per module, so that users
// only see each other when they are on the exact same screen (Figma-like).
// Routes listed here are excluded from presence (personal / non-business pages).
const PRESENCE_EXCLUDED_ROUTES = new Set([
  'login',
  'profile',
  'settings',
  'theme-studio',
  'notifications'
])

const PRESENCE_RECORD_ROUTES = new Set([
  'contractor-supply-statement',
  'contractor-transport-statement',
  'equipment-contractor-statement',
  'contractor-extract-statement',
  'contractor-detail',
  'extracts-detail',
  'edit-extract',
  'admin-reports-run',
  'reports-run',
  'admin-reports-from-table'
])

function presencePageForRoute(route) {
  const name = route?.name
  if (!name || PRESENCE_EXCLUDED_ROUTES.has(name)) return ''
  return name
}

function presenceRecordForRoute(route) {
  const name = route?.name
  if (!name || !PRESENCE_RECORD_ROUTES.has(name)) return null
  const id = Number(route?.params?.id)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export default {
  name: 'DashboardLayout',
  components: { AuthLogout, Button, DocumentTextIcon, WrenchScrewdriverIcon, ThemeIcon, VueDraggable, NotificationChanges, PresenceCursors },
  setup() {
    const { logout: authLogout, user } = useAuth()
    const router = useRouter()
    const notificationStore = useNotificationStore()

    const presencePage = computed(() => presencePageForRoute(router.currentRoute.value))
    const presenceRecord = computed(() => presenceRecordForRoute(router.currentRoute.value))
    const { members: presenceMembers } = usePresence(presencePage, presenceRecord)

    const togglePresence = () => {
      savePresenceSettings(!presenceEnabled.value)
    }

    // Dark mode (menu bindings — state lives in @/utils/colorMode)
    const isDarkMode = computed(() => colorMode.value === 'dark')
    const toggleColorMode = () => {
      setColorMode(isDarkMode.value ? 'light' : 'dark')
    }

    const perm = usePermissions()

    return { authLogout, user, router, notificationStore, presenceMembers, presenceEnabled, togglePresence, isDarkMode, toggleColorMode, can: perm.can, hasAnyPage: perm.hasAnyPage, permissionsForModule: perm.permissionsForModule }
  },
  data() {
    return {
      topMenus: { supplies: 'supplies', transport: 'transport', equipment: 'equipment', extracts: 'extracts', expenses: 'expenses', payments: 'payments', treasury: 'treasury', orgCharts: 'orgCharts', reports: 'reports', admin: 'admin' }, // messaging: 'messaging' (hidden for now)
      menuMap: {
        messaging: [
          { name: 'messaging', label: 'messaging.title', routeName: 'messaging' }
        ],
        supplies: [
          // { name: 'newSupply', label: 'dashboard.newSupply', routeName: 'new-supply' },
          { name: 'suppliesList', label: 'dashboard.suppliesList', routeName: 'supplies-list' },
          { name: 'suppliersList', label: 'dashboard.suppliersList', routeName: 'suppliers-list' },
          { name: 'crushersList', label: 'dashboard.crushersList', routeName: 'crushers-list' },
          { name:'suppliesItemList', label: 'dashboard.itemsList', routeName: 'supplies-items-list' },
          { name: 'vehiclesList', label: 'dashboard.vehiclesList', routeName: 'vehicles-list' },
          { name: 'contractorSupplyStatement', label: 'dashboard.contractorSupplyStatement', routeName: 'contractor-supply-statement' },
          { name: 'suppliesReport', label: 'dashboard.suppliesReport', routeName: 'supplies-report' }
        ],
        transport: [
          { name: 'transportList', label: 'dashboard.transportList', routeName: 'transport-list' },
          { name: 'transportContractorsList', label: 'dashboard.transportersList', routeName: 'transport-contractors-list' },
          { name: 'crushersList', label: 'dashboard.crushersList', routeName: 'transport-crushers-list' },
          { name:'transportItemsList', label: 'dashboard.itemsList', routeName: 'transport-items-list' },
          { name: 'vehiclesList', label: 'dashboard.vehiclesList', routeName: 'transport-vehicles' },
          { name: 'contractorTransportStatement', label: 'dashboard.contractorTransportStatement', routeName: 'contractor-transport-statement' },
          { name: 'transportReport', label: 'transport.reportMenu', routeName: 'transport-report' }
        ],
        equipment: [
          { name: 'equipmentLogList', label: 'dashboard.equipmentLog', routeName: 'equipment-log-list' },
          { name: 'contractorsList', label: 'dashboard.contractorsList', routeName: 'equipment-contractors-list' },
          { name: 'equipmentList', label: 'equipment.title', routeName: 'equipment-list' },
          { name: 'equipmentReport', label: 'equipment.reportMenu', routeName: 'equipment-report' },
          { name: 'driversList', label: 'dashboard.driversList', routeName: 'equipment-drivers-list' },
          { name: 'contractorRentals', label: 'dashboard.contractorStatement', routeName: 'equipment-contractor-statement' }
        ],
        extracts: [
          { name: 'extractsList', label: 'extracts.title', routeName: 'extracts-list' },
          { name: 'contractorsList', label: 'dashboard.contractorsList', routeName: 'extracts-contractors-list' },
          { name: 'extractItems', label: 'dashboard.extractItems', routeName: 'extracts-items' },
          { name: 'contractorStatement', label: 'dashboard.contractorStatement', routeName: 'contractor-extract-statement' },
        ],
        payments: [
          { name: 'payments', label: 'dashboard.payments', routeName: 'payments' }
        ],
        expenses: [
          { name: 'expensesList', label: 'dashboard.expenses', routeName: 'expenses-list' },
          { name: 'expensesTerms', label: 'expenses.termsManagement', routeName: 'expenses-terms' },
          { name: 'expensesReport', label: 'expenses.report', routeName: 'expenses-report' }
        ],
        treasury: [
          { name: 'treasury', label: 'dashboard.treasury', routeName: 'treasury' },
          { name: 'treasuryReport', label: 'treasury.report', routeName: 'treasury-report' },
        ],
        reports: [
          { name: 'reportsLanding', label: 'navbar.reports', routeName: 'reports-landing' },
          { name: 'contractorsActivityReport', label: 'dashboard.contractorsActivityReport', routeName: 'contractors-activity-report' }
        ],
        orgCharts: [
          { name: 'modulesChart', label: 'orgCharts.modulesTitle', routeName: 'admin-org-chart-modules' },
          { name: 'contractorsChart', label: 'orgCharts.contractorsTitle', routeName: 'admin-org-chart-contractors' },
          { name: 'treasuriesChart', label: 'orgCharts.treasuriesTitle', routeName: 'admin-org-chart-treasuries' },
          { name: 'suppliesChart', label: 'orgCharts.suppliesTitle', routeName: 'org-chart-supplies' },
          { name: 'transportChart', label: 'orgCharts.transportTitle', routeName: 'org-chart-transport' },
          { name: 'equipmentChart', label: 'orgCharts.equipmentTitle', routeName: 'org-chart-equipment' },
          { name: 'expensesChart', label: 'orgCharts.expensesTitle', routeName: 'org-chart-expenses' },
        ],
        admin: [
          { name: 'adminStatistics', label: 'adminStats.title', routeName: 'admin-statistics' },
          { name: 'changesByDate', label: 'changes.title', routeName: 'changes-by-date' },
          { name: 'approvalsInbox', label: 'approvals.title', routeName: 'approvals-inbox' },
          { name: 'usersList', label: 'users.title', routeName: 'users-list' },
          { name: 'userPermissions', label: 'users.permissions', routeName: 'admin-user-permissions' },
          { name: 'locations', label: 'locations.title', routeName: 'locations' },
          { name: 'units', label: 'units.title', routeName: 'admin-units-list' },
          { name: 'databaseBackup', label: 'admin.databaseBackup', routeName: 'admin-database-backup' },
          { name: 'systemLogs', label: 'systemLogs.title', routeName: 'admin-system-logs' },
          { name: 'systemChangeLogs', label: 'systemChangeLogs.title', routeName: 'admin-system-change-logs' },
          { name: 'activeUsers', label: 'admin.activeUsers', routeName: 'admin-active-users' },
          { name: 'reportsList', label: 'Reports', routeName: 'admin-reports-list' }
        ]
      },
      sidebarOpen: false,
      collapsedSidebar: JSON.parse(localStorage.getItem('sidebarCollapsed') || 'false'),
      sidebarHovered: false,
      showLogoutDialog: false,
      userMenuOpen: false,
      notificationMenuOpen: false,
      notificationPopupStyle: {},
      userPopupStyle: {},
      notifLoading: false,
      markingAllRead: false,
      notifItems: [],
      isMobile: window.innerWidth < 768,
      compactNavOpen: false,
      reports: [],
      menuOrder: [],
      moduleOrders: {},
      layoutLoaded: false,
      layoutSaving: false,
      editLayout: false
    }
  },
  computed: {
    // Like $route.fullPath, but ignores notification deep-link params (?focus, ?treasury)
    // so clearing them after opening the record doesn't remount the page
    routeViewKey() {
      const query = { ...this.$route.query }
      delete query.focus
      delete query.treasury
      const qs = new URLSearchParams(query).toString()
      return this.$route.path + (qs ? `?${qs}` : '')
    },
    isRTL() { return this.$i18n?.locale === 'ar' },
    iconTick() {
      return iconRevision.value
    },
    themeTick() {
      return themeRevision.value
    },
    sidebarType() {
      void this.themeTick
      return loadTheme().sidebarType || 'static'
    },
    showSidebarOverlay() {
      return shouldShowBackdrop(this.sidebarControllerState)
    },
    sidebarControllerState() {
      return {
        sidebarType: this.sidebarType,
        isMobile: this.isMobile,
        isRTL: this.isRTL,
        sidebarOpen: this.sidebarOpen,
        effectiveCollapsed: false,
        collapsedSidebar: this.collapsedSidebar,
        sidebarHovered: this.sidebarHovered,
        sidebarPinned: !this.collapsedSidebar
      }
    },
    showDesktopMenuToggle() {
      return this.isMobile || showDesktopToggle(this.sidebarType)
    },
    effectiveCollapsed() {
      return resolveEffectiveCollapsed(this.sidebarControllerState)
    },
    headerClasses() {
      return [
        'flex items-center justify-between gap-2 px-3 py-2.5 theme-text-light shadow-lg shadow-slate-950/20 sm:gap-4 sm:px-4 sm:py-3 lg:px-6 transition-all duration-300 ease-in-out border border-slate-800/70 theme-dashboard-header',
        this.isMobile ? 'fixed inset-x-2 top-2 z-50 w-auto' : 'relative mx-2 mt-2',
        this.compactNavOpen ? 'z-[45]' : ''
      ]
    },
    mainClasses() {
      return 'layout-main dashboard-module-content app-scrollbar theme-main-gradient overflow-y-auto' + (this.$route?.meta?.module === 'notifications' ? ' layout-main--full' : '')
    },
    showSidebarLabels() {
      return shouldShowSidebarLabels(this.sidebarControllerState)
    },
    showCollapseControl() {
      return !this.isMobile && showCollapseControl(this.sidebarType)
    },
    headerGradient() { return 'theme-dashboard-header' },
    userInitials() {
      if (!this.user || !this.user.name) return '??'
      const names = this.user.name.trim().split(' ')
      const first = names[0]?.[0] || ''
      const second = names[1]?.[0] || ''
      return (first + second).toUpperCase() || 'U'
    },
    langBtnClass() {
      return (lang) => this.$i18n.locale === lang
        ? 'bg-white/90 theme-ring-active scale-105 shadow-sm'
        : 'opacity-80 hover:opacity-100 hover:bg-white/10'
    },
    asideClasses() {
      void this.themeTick
      return getSidebarAsideClasses(this.sidebarControllerState)
    },
    isAdmin() {
      if (!this.user || !this.user.roles) return false
      return this.user.roles.some(role => role.roleId === 1)
    },
    isHorizontal() {
      return this.sidebarType === 'horizontal'
    },
    defaultTopKeys() {
      const keys = Object.keys(this.topMenus)
      if (this.isAdmin) return ['admin'].concat(keys.filter(k => k !== 'admin'))
      return keys.filter(k => this.hasAnyPage(k) && k !== 'admin')
    },
    currentModuleOrder: {
      get() {
        return this.moduleOrders[this.selectedTop] || []
      },
      set(value) {
        this.moduleOrders = { ...this.moduleOrders, [this.selectedTop]: value }
      }
    },
    filteredVerticalMenu() {
      // Notifications page — no sidebar
      if (this.$route?.meta?.module === 'notifications') return []

      // When viewing profile-related pages, show a small profile menu
      const profileRoutes = ['profile', 'settings']
      if (profileRoutes.includes(this.currentRouteName) || ['profile', 'settings'].includes(this.$route?.meta?.module)) {
        return [
          { name: 'profile', label: 'profile.title', routeName: 'profile' },
          { name: 'settings', label: 'profile.settings', routeName: 'settings' },
          { name: 'signout', label: 'labels.signOut', routeName: 'signout' }
        ]
      }

      const menu = this.verticalMenu || []
      if (this.selectedTop === 'admin' && !this.isAdmin) {
        return []
      }
      const normalizeTitle = title => String(title || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase()
      const dynamicReportTitles = new Set(
        this.reportsForModule.flatMap(report => [report.title, report.arTitle]).map(normalizeTitle).filter(Boolean)
      )
      return menu.filter(item => !dynamicReportTitles.has(normalizeTitle(this.$t(item.label))))
    },
    reportsForModule() {
      if (!this.reports || !this.selectedTop) return []
      if (this.selectedTop === 'reports') {
        return this.reports
      }
      const selectedModule = this.normalizeDashboardModule(this.selectedTop)
      return this.reports.filter((r) => this.normalizeDashboardModule(r?.module) === selectedModule)
    },
    currentRouteName() { return this.$route.name || '' },
    currentItem() {
      const routeName = this.currentRouteName
      for (const menuItems of Object.values(this.menuMap)) {
        const item = menuItems.find(i => i.routeName === routeName)
        if (item) return item
      }
      return null
    },
    currentLabel() { return this.currentItem ? this.currentItem.label : '' },
    isReportsListActive() {
      return this.currentRouteName === 'admin-reports-list' || String(this.currentRouteName || '').startsWith('admin-reports-')
    },
    selectedTop() {
      const routeName = this.currentRouteName
      // If the route explicitly opts out of dashboard top selection, keep no top highlight.
      const routeModule = this.$route?.meta?.module
      if (routeModule === 'profile' || routeModule === 'settings' || routeName === 'settings' || routeModule === 'notifications') return ''

      if (routeName === 'reports-landing' || routeName === 'reports-run' || routeName === 'contractors-activity-report' || routeName === 'report-expenses-report' || routeName === 'report-company-transactions') return 'reports'

      // If route has explicit mode (params/query/meta) prefer it to determine the top menu
      const routeMode = (this.$route && (this.$route.params?.mode || this.$route.query?.mode || this.$route.meta?.mode)) || ''
      if (String(routeMode).toLowerCase() === 'equipment') return 'equipment'
      // If we're opening a report, look up the report and use its module
      if (routeName === 'admin-reports-run') {
        const reportId = this.$route?.params?.id
        if (reportId && this.reports && this.reports.length) {
          const report = this.reports.find(r => r.id == reportId || r.id === String(reportId))
          if (report && report.module) {
            return this.normalizeDashboardModule(report.module) || 'admin'
          }
        }
      }
      // If we're on contractor detail, prefer the originating module from query param
      const from = this.$route?.query?.from
      if (routeName === 'contractor-detail' && from) {
        const f = String(from).toLowerCase()
        if (f === 'transport') return 'transport'
        if (f === 'supplies' || f === 'export') return 'supplies'
        // Accept various legacy and new identifiers for equipment/rentals
        if (f === 'equipment' || f === 'equipmentlogs' || f === 'equipmentlog') return 'equipment'
        if (f === 'extract' || f === 'extracts') return 'extracts'
      }
      // Extracts module routes
      const extractsRoutes = ['extracts-list', 'create-extract', 'extracts-detail', 'extracts-items', 'extracts-contractors-list', 'contractor-extract-statement']
      if (extractsRoutes.includes(routeName)) return 'extracts'
      const suppliesRoutes = ['new-supply', 'supplies-list', 'supplies-report', 'supliers-list', 'contractor-supply-statement', 'crushers-list', 'vehicles-list']
      const transportRoutes = ['transport-list', 'transport-report', 'transport-items-list', 'transport-contractors-list', 'transport-vehicles', 'transport-crushers-list', 'contractor-transport-statement']
      const equipmentRoutes = ['equipment-log-list', 'equipment-report', 'equipment-list', 'equipment-drivers-list', 'equipment-contractors-list', 'equipment-contractor-statement']
      const walletRoutes = ['treasury', 'company-transactions', 'treasury-report']
      const expensesRoutes = ['expenses-list', 'expenses-terms', 'expenses-report']
      const paymentRoutes = ['payments']
      const reportsRoutes = ['reports-landing', 'contractors-activity-report', 'admin-reports-list', 'admin-reports-run']
      const adminRoutes = ['admin-statistics', 'admin-database-backup', 'admin-system-logs', 'admin-active-users', 'changes-by-date', 'approvals-inbox', 'users-list', 'admin-user-permissions', 'locations', 'admin-units-list', 'admin-reports-list', 'admin-reports-edit', 'admin-reports-run']
      const orgChartRoutes = ['admin-org-chart-modules', 'admin-org-chart-contractors', 'admin-org-chart-treasuries', 'org-chart-supplies', 'org-chart-transport', 'org-chart-equipment', 'org-chart-expenses']
      if (routeName === 'messaging') return 'messaging'
      if (suppliesRoutes.includes(routeName)) return 'supplies'
      if (transportRoutes.includes(routeName)) return 'transport'
      if (equipmentRoutes.includes(routeName)) return 'equipment'
      if (paymentRoutes.includes(routeName)) return 'payments'
      if (expensesRoutes.includes(routeName)) return 'expenses'
      if (walletRoutes.includes(routeName)) return 'treasury'
      if (reportsRoutes.includes(routeName)) return 'reports'
      if (orgChartRoutes.includes(routeName)) return 'orgCharts'
      if (adminRoutes.includes(routeName)) return 'admin'
      return 'supplies'
    },
    verticalMenu() {
      const allowedKeys = new Set(this.permissionsForModule(this.selectedTop) || [])
      const items = (this.menuMap[this.selectedTop] || []).filter(item => {
        const key = permissionKeyForRoute(item.routeName)
        return !key || allowedKeys.has(key)
      })
      const order = this.moduleOrders[this.selectedTop] || []
      if (!order.length) return items
      const ordered = []
      for (const routeName of order) {
        const item = items.find(i => i.routeName === routeName)
        if (item) ordered.push(item)
      }
      const rest = items.filter(i => !order.includes(i.routeName))
      return ordered.concat(rest)
    }
  },
  watch: {
    collapsedSidebar(v) { localStorage.setItem('sidebarCollapsed', JSON.stringify(v)) },
    showSidebarOverlay(visible) {
      lockBodyScroll(this.isMobile && visible)
    },
    sidebarType() {
      this.syncSidebarOpenState()
    },
    isMobile() {
      this.syncSidebarOpenState()
    },
    defaultTopKeys() {
      this.menuOrder = this.mergeByOrder(this.menuOrder, this.defaultTopKeys)
    },
    selectedTop() {
      const key = this.selectedTop
      if (!key || !this.layoutLoaded) return
      const defaults = (this.menuMap[key] || []).map(i => i.routeName)
      this.moduleOrders = {
        ...this.moduleOrders,
        [key]: this.mergeByOrder(this.moduleOrders[key] || [], defaults)
      }
    }
  },
  created() {
    this.menuOrder = [...this.defaultTopKeys]
  },
  methods: {
    normalizeDashboardModule(moduleName) {
      const norm = String(moduleName || '').toLowerCase().replace(/[^a-z0-9]/g, '')
      if (!norm) return ''
      if (['supplies', 'supply', 'exports', 'export'].includes(norm)) return 'supplies'
      if (['transport', 'transports'].includes(norm)) return 'transport'
      if ([
        'equipment',
        'equipmentlog',
        'equipmentlogs',
        'rent',
        'rents',
        'rental',
        'rentals',
        'equipmentrental',
        'equipmentrentals'
      ].includes(norm)) return 'equipment'
      if ([
        'companywallet',
        'wallet',
        'companyfinance',
        'finance',
        'treasury',
        'expenses',
        'expense',
        'transactions',
        'companytransactions'
      ].includes(norm)) return 'companyWallet'
      if (['extract', 'extracts'].includes(norm)) return 'extracts'
      if (['payment', 'payments'].includes(norm)) return 'payments'
      if (['admin', 'administration'].includes(norm)) return 'admin'
      return norm
    },
    isDynamicReportActive(report) {
      if (!report) return false
      if (this.currentRouteName !== 'admin-reports-run' && this.currentRouteName !== 'reports-run') return false
      return String(this.$route?.params?.id) === String(report.id)
    },
    selectTop(key) {
      const allowedKeys = new Set(this.permissionsForModule(key) || [])
      const first = (this.menuMap[key] || []).find(item => {
        const k = permissionKeyForRoute(item.routeName)
        return !k || allowedKeys.has(k)
      })
      if (first) {
        this.router.push({ name: first.routeName })
      }
      this.sidebarOpen = false
      this.compactNavOpen = false
    },
    selectVertical(routeName) {
      if (routeName === 'contractor-supply-statement') {
        this.router.push({ 
          name: 'contractor-supply-statement',
          // query: { transaction_type: 'EXPORT' }
        })
        if (this.isMobile) this.sidebarOpen = false
        return
      }
      if (routeName === 'signout') {
        this.showLogoutDialog = true
        if (this.isMobile) this.sidebarOpen = false
        return
      } else {
        this.router.push({ name: routeName })
      }
      if (this.isMobile) this.sidebarOpen = false
    },
    toggleSidebar() { this.sidebarOpen = !this.sidebarOpen },
    toggleCollapsed() {
      if (this.isMobile) return
      this.collapsedSidebar = !this.collapsedSidebar
    },
    syncSidebarOpenState() {
      if (this.isMobile) {
        if (!this.sidebarOpen) lockBodyScroll(false)
        return
      }
      lockBodyScroll(false)
      if (startsClosedOnDesktop(this.sidebarType)) {
        this.sidebarOpen = false
      } else {
        this.sidebarOpen = true
      }
    },
    onSidebarEscape(e) {
      if (e.key !== 'Escape') return
      this.sidebarOpen = false
      this.compactNavOpen = false
      this.notificationMenuOpen = false
      this.userMenuOpen = false
    },
    toggleCompactNav() { this.compactNavOpen = !this.compactNavOpen },
    resetSidebarHover() { this.sidebarHovered = false },
    toggleUserMenu() {
      this.userMenuOpen = !this.userMenuOpen
      this.notificationMenuOpen = false
      this.updateHeaderPopupPositions()
    },
    updateHeaderPopupPositions() {
      const position = (anchor, width) => {
        if (!anchor) return {}
        const rect = anchor.getBoundingClientRect()
        const actualWidth = Math.min(width, window.innerWidth - 24)
        const desiredLeft = this.isRTL ? rect.right - actualWidth : rect.left
        const left = Math.max(12, Math.min(desiredLeft, window.innerWidth - actualWidth - 12))
        return {
          left: left + 'px',
          top: (rect.bottom + 8) + 'px',
          width: actualWidth + 'px',
          maxHeight: Math.max(100, window.innerHeight - rect.bottom - 20) + 'px',
          overflowY: 'auto',
          zIndex: 'var(--layout-z-dropdown, 130)'
        }
      }
      if (this.notificationMenuOpen) this.notificationPopupStyle = position(this.$refs.notificationAnchor, 384)
      if (this.userMenuOpen) this.userPopupStyle = position(this.$refs.userMenuAnchor, 210)
    },
    onDashboardDocumentClick(event) {
      const inside = (...refs) => refs.some(ref => this.$refs[ref]?.contains(event.target))
      if (!inside('notificationAnchor', 'notificationPopup')) this.notificationMenuOpen = false
      if (!inside('userMenuAnchor', 'userMenuPopup')) this.userMenuOpen = false
      if (this.compactNavOpen && !this.$refs.dashboardHeader?.contains(event.target)) this.compactNavOpen = false
    },
    navigateToReport() { 
      this.router.push({ name: 'equipment-report' })
    },
    navigateToStatement(contractorId) {
      let routeName = 'contractor-supply-statement'
      const top = this.selectedTop
      if (top === 'transport') routeName = 'contractor-transport-statement'
      else if (top === 'equipment') routeName = 'equipment-contractor-statement'
      else if (top === 'extracts') routeName = 'contractor-extract-statement'

      this.router.push({ name: routeName, params: { id: contractorId } })
      if (contractorId) localStorage.setItem('contractor-statement-id', contractorId.toString())
      if (this.isMobile) this.sidebarOpen = false
    },
    goToProfile() { this.router.push({ name: 'profile' }) },
    goToSettings() { this.router.push({ name: 'settings' }) },
    handleLogoutSuccess() {
      this.showLogoutDialog = false
      this.router.push({ name: 'login' })
    },
    switchLang(lang) {
      this.$i18n.locale = lang
      localStorage.setItem('app-locale', lang)
      document.documentElement.lang = lang
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    },
    toggleNotificationMenu() {
      this.notificationMenuOpen = !this.notificationMenuOpen
      this.userMenuOpen = false
      if (this.notificationMenuOpen) {
        this.updateHeaderPopupPositions()
        this.fetchNotifPreview()
      }
    },
    async fetchNotifPreview() {
      this.notifLoading = true
      try {
        const res = await getNotifications({ page: 1, pageSize: 10 })
        const data = res?.data
        if (Array.isArray(data)) {
          this.notifItems = data
        } else if (data?.items) {
          this.notifItems = data.items
        } else if (data?.data) {
          this.notifItems = data.data
        } else {
          this.notifItems = []
        }
      } catch {
        this.notifItems = []
      } finally {
        this.notifLoading = false
      }
    },
    async onNotifClick(item) {
      this.notificationMenuOpen = false
      if (!item.isRead) {
        try { await markNotificationRead(item.id) } catch { /* ignore */ }
        this.notificationStore.unreadCount = Math.max(0, this.notificationStore.unreadCount - 1)
        item.isRead = true
      }
      const route = resolveNotificationRoute(item)
      if (route) this.router.push(route)
    },
    async markAllRead() {
      if (this.markingAllRead) return
      this.markingAllRead = true
      try {
        await markAllNotificationsRead()
        this.notificationStore.unreadCount = 0
        this.notifItems.forEach(item => { item.isRead = true })
      } catch { /* ignore */ } finally {
        this.markingAllRead = false
      }
    },
    typeColor(type) {
      const map = {
        expense: '#ef4444', payment: '#22c55e', treasury: '#f59e0b',
        approval: '#8b5cf6', supply: '#3b82f6', transport: '#06b6d4',
        equipment: '#f97316', extract: '#14b8a6', rental: '#ec4899',
        'petroleum-supply': '#6366f1', wallet: '#10b981'
      }
      return map[type] || '#6b7280'
    },
    typeAbbr(type) {
      const map = {
        expense: 'م', payment: 'د', treasury: 'خ',
        approval: 'و', supply: 'ت', transport: 'ن',
        equipment: 'ع', extract: 'م', rental: 'إ',
        'petroleum-supply': 'ب', wallet: 'م'
      }
      return map[type] || '?'
    },
    formatNotifDate(dateStr) {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      const now = new Date()
      const diff = now - d
      if (diff < 60000) return this.$i18n.locale === 'ar' ? 'الآن' : 'now'
      if (diff < 3600000) return Math.floor(diff / 60000) + (this.$i18n.locale === 'ar' ? ' د' : 'm')
      if (diff < 86400000) return Math.floor(diff / 3600000) + (this.$i18n.locale === 'ar' ? ' س' : 'h')
      return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d)
    },
    menuIconComponent(name) {
      void this.iconTick
      return getMenuIcon(name)
    },
    onResize() {
      const wasMobile = this.isMobile
      this.isMobile = window.innerWidth < 768
      if (wasMobile !== this.isMobile) {
        this.sidebarOpen = false
        this.syncSidebarOpenState()
      }
      if (window.innerWidth < 768 || window.innerWidth > 959) {
        this.compactNavOpen = false
      }
    }
    ,
    mergeByOrder(stored, defaults) {
      const known = stored.filter(k => defaults.includes(k))
      const missing = defaults.filter(k => !known.includes(k))
      return known.concat(missing)
    },
    resetToDefaultOrders() {
      const modules = {}
      for (const key of Object.keys(this.menuMap)) {
        modules[key] = (this.menuMap[key] || []).map(i => i.routeName)
      }
      this.moduleOrders = modules
    },
    async loadMenuLayout() {
      try {
        const res = await getUserPreference('menuLayout')
        const layout = res?.data?.value || {}
        this.menuOrder = this.mergeByOrder(
          Array.isArray(layout.menus) ? layout.menus : [],
          this.defaultTopKeys
        )
        const modules = {}
        for (const key of Object.keys(this.menuMap)) {
          const stored = layout.modules?.[key]
          modules[key] = this.mergeByOrder(
            Array.isArray(stored) ? stored : [],
            (this.menuMap[key] || []).map(i => i.routeName)
          )
        }
        this.moduleOrders = modules
      } catch (e) {
        this.menuOrder = [...this.defaultTopKeys]
        this.resetToDefaultOrders()
      } finally {
        this.layoutLoaded = true
      }
    },
    async persistLayout() {
      if (this.layoutSaving) return
      this.layoutSaving = true
      try {
        await saveUserPreference('menuLayout', {
          menus: this.menuOrder,
          modules: this.moduleOrders
        })
        if (window.$toast) window.$toast(this.$t('dashboard.layoutSaved'), 'success')
      } catch (e) {
        if (window.$toast) window.$toast(this.$t('dashboard.layoutSaveError'), 'error')
      } finally {
        this.layoutSaving = false
      }
    },
    toggleEditLayout() {
      this.editLayout = !this.editLayout
    },
    onLayoutEnd() {
      this.persistLayout()
    },
    resetLayout() {
      if (!window.confirm(this.$t('dashboard.resetLayoutConfirm'))) return
      this.menuOrder = [...this.defaultTopKeys]
      this.resetToDefaultOrders()
      this.persistLayout()
    },
    async loadReports() {
      try {
        const res = await getReportDefs()
        const payload = res?.data
        if (Array.isArray(payload)) this.reports = payload
        else if (Array.isArray(payload?.items)) this.reports = payload.items
        else if (Array.isArray(payload?.data)) this.reports = payload.data
        else this.reports = []
      } catch (err) {
        console.error('Failed to load reports', err)
        this.reports = []
      }
    },
    openReport(reportId) {
      // Navigate to report run page with the report id
      // When on treasury page, open the treasury report within the treasury context
      // instead of the admin report runner so the user stays in the treasury section.
      if (this.selectedTop === 'treasury') {
        this.router.push({ name: 'treasury-report' })
      } else {
        const name = this.selectedTop === 'reports' ? 'reports-run' : 'admin-reports-run'
        this.router.push({ name, params: { id: reportId } })
      }
      if (this.isMobile) this.sidebarOpen = false
    }
  },
  mounted() {
    document.documentElement.lang = this.$i18n.locale || 'en'
    document.documentElement.dir = this.isRTL ? 'rtl' : 'ltr'
    if (isSidebarCollapsedByDefault(loadTheme().sidebarType) && !this.isMobile) {
      this.collapsedSidebar = true
    }
    this.syncSidebarOpenState()
    window.addEventListener('resize', this.onResize)
    window.addEventListener('resize', this.updateHeaderPopupPositions)
    window.addEventListener('scroll', this.updateHeaderPopupPositions, true)
    this.onResize()
    document.addEventListener('keydown', this.onSidebarEscape)
    this.loadReports()
    this.loadMenuLayout()
    document.addEventListener('click', this.onDashboardDocumentClick)
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('resize', this.updateHeaderPopupPositions)
    window.removeEventListener('scroll', this.updateHeaderPopupPositions, true)
    document.removeEventListener('click', this.onDashboardDocumentClick)
    document.removeEventListener('keydown', this.onSidebarEscape)
    lockBodyScroll(false)
  }
}
</script>

<style scoped>
.direction-rtl {
  direction: rtl;
}

.dashboard-shell > header {
  min-height: 4.25rem;
  flex-shrink: 0;
  border-radius: 1rem;
  border-color: rgba(255, 255, 255, 0.12);
  background-image:
    linear-gradient(110deg, rgba(var(--theme-primary-rgb), 0.98), rgba(var(--theme-primary-rgb), 0.84));
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16);
  backdrop-filter: blur(16px);
}

.dark .dashboard-shell > header {
  background-image:
    linear-gradient(135deg, rgba(15, 23, 42, 0.92) 0%, rgba(var(--theme-primary-rgb), 0.12) 100%);
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
}

.top-nav-toggle {
  display: none;
}

.top-nav-desktop {
  display: none;
}

@media (min-width: 960px) {
  .top-nav-desktop {
    display: flex;
    flex-wrap: nowrap;
    justify-content: center;
    gap: 0.25rem;
  }

  .top-nav-item {
    flex-shrink: 0;
    white-space: nowrap;
    padding-inline: 0.5rem;
    padding-block: 0.375rem;
    font-size: 0.875rem;
  }
}

@media (min-width: 960px) and (max-width: 1285px) {
  .dashboard-shell > header {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    column-gap: 0.5rem;
    row-gap: 0.25rem;
  }

  .dashboard-shell > header > div:first-child {
    display: contents;
  }

  .dashboard-shell > header > div:first-child > button:first-child {
    grid-column: 1;
    grid-row: 1;
  }

  .dashboard-shell > header > div:first-child > div:first-of-type {
    grid-column: 2;
    grid-row: 1;
  }

  .dashboard-shell > header > div:first-child > nav {
    grid-column: 1 / -1;
    grid-row: 2;
    justify-content: center;
    width: 100%;
    margin-inline: 0 !important;
  }

  .dashboard-shell > header > div:last-child {
    grid-column: 3;
    grid-row: 1;
  }
}

@media (min-width: 768px) and (max-width: 959px) {
  .top-nav-toggle {
    display: inline-flex;
  }

  .top-nav-compact-open {
    position: absolute;
    inset-block-start: calc(100% + 0.5rem);
    inset-inline-start: calc(var(--layout-sidebar-expanded) + 0.5rem);
    inset-inline-end: 0.5rem;
    z-index: var(--layout-z-popover);
    display: grid;
    max-height: calc(100dvh - 7rem);
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 0.375rem;
    overflow-y: auto;
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 1rem;
    background: linear-gradient(135deg, rgba(var(--theme-primary-rgb), 0.99), rgba(var(--theme-primary-rgb), 0.92));
    padding: 0.5rem;
    box-shadow: 0 16px 36px rgba(15, 23, 42, 0.24);
  }

  .top-nav-compact-open .top-nav-item {
    width: 100%;
    min-width: 0;
    justify-content: flex-start;
    white-space: nowrap;
    font-size: 0.875rem;
  }
}

@media (min-width: 1536px) {
  .top-nav-desktop {
    gap: 0.5rem;
  }

  .top-nav-item {
    padding-inline: 1rem;
    padding-block: 0.5rem;
    font-size: 0.875rem;
  }
}

@media (max-width: 480px) {
  .dashboard-shell > header {
    gap: 0.375rem;
  }

  .dashboard-shell > header > div:first-child {
    gap: 0.25rem;
  }

  .dashboard-shell > header > div:first-child > button:first-child {
    width: 2rem;
    height: 2rem;
    padding: 0.375rem;
  }

  .dashboard-shell > header > div:first-child > button:first-child svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  .dashboard-brand-logo {
    height: 2.25rem;
  }

  .header-controls {
    gap: 0.375rem;
  }

  .dashboard-layout-reset-toggle {
    display: none;
  }

  .dashboard-layout-edit-toggle {
    width: 2rem;
    height: 2rem;
  }

  .dashboard-layout-edit-toggle svg {
    width: 1rem;
    height: 1rem;
  }

  .header-controls > [role='group'] {
    gap: 0;
    padding: 0.125rem;
  }

  .header-controls > [role='group'] button {
    padding: 0.125rem;
  }

  .header-controls > [role='group'] img {
    width: 1.125rem;
    height: 1.125rem;
  }

  .header-controls > .relative > button {
    width: 2rem;
    height: 2rem;
  }

  .header-controls > .relative > button svg {
    width: 1rem;
    height: 1rem;
  }
}

@media (max-width: 360px) {
  .dashboard-shell > header {
    gap: 0.25rem;
    padding-inline: 0.5rem;
    padding-block: 0.375rem;
  }

  .dashboard-shell > header > div:first-child {
    gap: 0.25rem;
  }

  .dashboard-shell > header > div:first-child > button:first-child {
    width: 2rem;
    height: 2rem;
    padding: 0.375rem;
  }

  .dashboard-shell > header > div:first-child > button:first-child svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  .dashboard-brand-logo {
    height: 2rem;
  }

  .header-controls {
    gap: 0.25rem;
  }
}

.dashboard-shell > header :deep(button:focus-visible),
.dashboard-shell .layout-sidebar :deep(button:focus-visible) {
  outline: 2px solid rgba(var(--theme-primary-rgb), 0.7);
  outline-offset: 2px;
}

.dashboard-shell .layout-sidebar {
  border: 1px solid rgba(var(--theme-primary-rgb), 0.12);
  border-radius: 1rem;
  background: rgb(255 255 255 / 0.96);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.1);
  backdrop-filter: blur(14px);
}

.dark .dashboard-shell .layout-sidebar {
  background: var(--theme-surface-bg);
  border-color: var(--theme-surface-border);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(14px);
}

.dashboard-shell .layout-sidebar :deep(.sidebar-link) {
  border-radius: 0.75rem;
  min-height: 2.875rem;
  transition:
    background-color 150ms ease,
    color 150ms ease,
    box-shadow 150ms ease,
    transform 150ms ease;
}

.dashboard-shell .layout-sidebar :deep(.sidebar-link:not(.sidebar-link-active):hover) {
  background: rgba(var(--theme-primary-rgb), 0.08);
  box-shadow: inset 0 0 0 1px rgba(var(--theme-primary-rgb), 0.12);
}

.dark .dashboard-shell .layout-sidebar :deep(.sidebar-link:not(.sidebar-link-active):hover) {
  background: rgba(255, 255, 255, 0.03);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
}

.dashboard-shell .layout-sidebar :deep(.sidebar-link-active) {
  box-shadow: 0 8px 20px rgba(var(--theme-primary-rgb), 0.22);
}

.dashboard-shell .layout-sidebar :deep(.sidebar-link-icon) {
  border-radius: 0.75rem;
}

.dark .dashboard-shell .layout-sidebar :deep(.sidebar-link-icon) {
  color: var(--theme-text-light-secondary);
  fill: none;
  stroke: currentColor;
}

.dashboard-shell .top-nav-item {
  border: 1px solid transparent;
  min-height: 2.5rem;
  border-radius: 0.75rem;
  transition:
    background-color 150ms ease,
    border-color 150ms ease,
    color 150ms ease,
    box-shadow 150ms ease;
}

.dashboard-shell .top-nav-item-active {
  background: linear-gradient(90deg, var(--theme-primary), var(--theme-primary-dark));
  color: #f8fafc !important;
}

.dashboard-shell .theme-sidebar-item-active,
.dashboard-shell .sidebar-link-active {
  color: #f8fafc !important;
}

.dashboard-shell .top-nav-item:hover {
  border-color: rgba(255, 255, 255, 0.16);
}

.dashboard-shell .top-nav-item:focus-visible {
  outline-color: rgba(255, 255, 255, 0.8);
}

.sidebar-link {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.sidebar-link-collapsed {
  width: 3rem;
  min-width: 3rem;
  height: 3rem;
  min-height: 3rem;
  border-radius: 1rem;
}

.sidebar-link-collapsed:not(.sidebar-link-active) {
  background: transparent;
  box-shadow: none;
}

.sidebar-link-collapsed:not(.sidebar-link-active):hover {
  background: rgba(var(--theme-primary-rgb), 0.08);
}

.sidebar-link-collapsed .sidebar-link-icon {
  height: 2.5rem;
  width: 2.5rem;
}

.sidebar-link-collapsed:not(.sidebar-link-active) .sidebar-link-icon {
  background: transparent !important;
  color: rgb(var(--theme-primary-600)) !important;
}
.dark .sidebar-link-collapsed:not(.sidebar-link-active) .sidebar-link-icon {
  color: var(--theme-text-light-secondary) !important;
}

.sidebar-link-collapsed:not(.sidebar-link-active):hover .sidebar-link-icon {
  background: rgba(var(--theme-primary-rgb), 0.12) !important;
  color: rgb(var(--theme-primary-700)) !important;
}

.layout-main--full {
  margin-inline: auto;
  max-width: 100%;
}
@media (min-width: 768px) {
  .layout-main--full {
    padding-inline: 2rem;
    max-width: 960px;
  }
}

.theme-btn-primary {
  background: rgb(var(--theme-primary-600));
  color: #fff;
}
.theme-btn-primary:hover {
  background: rgb(var(--theme-primary-700));
}
.theme-btn-primary svg {
  stroke: currentColor;
}

.sidebar-link::before {
  content: '';
  position: absolute;
  inset-block: 0.5rem;
  inset-inline-start: 0.2rem;
  width: 0.22rem;
  border-radius: 9999px;
  background: rgb(255 255 255 / 0.92);
  opacity: 0;
  transform: scaleY(0.35);
  transform-origin: center;
  z-index: 0;
}

.sidebar-link-active {
  animation: sidebar-active-glow 2.2s ease-in-out infinite;
}

.sidebar-link-active::before {
  opacity: 1;
  animation: sidebar-active-indicator 1.45s cubic-bezier(0.4, 0, 0.2, 1) infinite alternate;
}

.sidebar-label-enter-active,
.sidebar-label-leave-active {
  transition: opacity 180ms ease, transform 220ms ease, max-width 220ms ease;
  overflow: hidden;
  white-space: nowrap;
}

.sidebar-label-enter-from,
.sidebar-label-leave-to {
  opacity: 0;
  transform: translateX(-8px);
  max-width: 0;
}

.direction-rtl .sidebar-label-enter-from,
.direction-rtl .sidebar-label-leave-to {
  transform: translateX(8px);
}

.sidebar-label-enter-to,
.sidebar-label-leave-from {
  opacity: 1;
  transform: translateX(0);
  max-width: 14rem;
}

.sidebar-link-collapsed.sidebar-link-active {
  border-radius: 1rem;
  animation: none;
}

.sidebar-link-collapsed.sidebar-link-active::before {
  display: none;
  inset-block: 0.55rem;
  inset-inline-start: 0.16rem;
  width: 0.18rem;
  animation: none;
  opacity: 1;
  transform: scaleY(1);
}

.sidebar-link-collapsed.sidebar-link-active .sidebar-link-icon {
  background: transparent !important;
  box-shadow: none !important;
  color: rgb(255 255 255) !important;
  transform: none !important;
}

/* Sidebar transition */
.layout-sidebar {
  transition:
    width var(--layout-motion-duration) var(--layout-motion-ease),
    transform var(--layout-motion-duration) var(--layout-motion-ease),
    box-shadow var(--layout-motion-duration) var(--layout-motion-ease);
}

/* Modern scrollbar style for dashboard scroll areas */
.app-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: var(--theme-scrollbar-thumb-color) var(--theme-scrollbar-track-bg);
  scrollbar-gutter: stable;
}

.app-scrollbar::-webkit-scrollbar {
  width: var(--theme-scrollbar-size);
  height: var(--theme-scrollbar-size);
}

.app-scrollbar::-webkit-scrollbar-track {
  background: var(--theme-scrollbar-track-bg);
  border-radius: 9999px;
}

.app-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, var(--theme-scrollbar-thumb-start), var(--theme-scrollbar-thumb-end));
  border-radius: 9999px;
  border: 2px solid var(--theme-scrollbar-thumb-border);
  background-clip: padding-box;
}

.app-scrollbar:hover::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, var(--theme-scrollbar-thumb-hover-start), var(--theme-scrollbar-thumb-hover-end));
  border: 2px solid var(--theme-scrollbar-thumb-border);
  background-clip: padding-box;
}

/* Fade transition for router views */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

/* Animate fade-in for dropdown */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}

@keyframes sidebar-active-glow {
  0%,
  100% {
    box-shadow: 0 8px 18px rgba(var(--theme-primary-rgb), 0.18);
  }
  50% {
    box-shadow: 0 12px 26px rgba(var(--theme-primary-rgb), 0.3);
  }
}

@keyframes sidebar-active-indicator {
  0% {
    transform: scaleY(0.45) translateY(-0.1rem);
  }
  100% {
    transform: scaleY(1) translateY(0.1rem);
  }
}
</style>
