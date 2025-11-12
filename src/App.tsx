import { ChangelogModal } from '@/components/ChangelogModal';
// Lazy load page components for better code splitting
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ServerRegionToggle } from '@/components/ServerRegionToggle';
import { getLatestChangelog } from '@/data/changelog';
import { useBreakpoints } from '@/hooks/useBreakpoints';
import type { ChangelogEntry } from '@/models/types';
import { useChangelogStore } from '@/stores/changelogStore';
import {
  ActionIcon,
  Affix,
  Box,
  CloseButton,
  ColorSchemeScript,
  Divider,
  Drawer,
  Group,
  LoadingOverlay,
  NavLink,
  Stack,
  Title,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconHistory,
  IconHome,
  IconInfoCircle,
  IconMenu2,
  IconMoon,
  IconSun,
} from '@tabler/icons-react';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Route, Switch, useLocation } from 'wouter';

// Lazy load page components
const HomePage = lazy(() =>
  import('@/components/pages/HomePage').then(m => ({ default: m.HomePage }))
);
const AboutPage = lazy(() =>
  import('@/components/pages/AboutPage').then(m => ({ default: m.AboutPage }))
);
const GameTipsPage = lazy(() =>
  import('@/components/pages/GameTipsPage').then(m => ({ default: m.GameTipsPage }))
);
const ChangelogPage = lazy(() =>
  import('@/components/pages/ChangelogPage').then(m => ({ default: m.ChangelogPage }))
);

export default function App() {
  // Control drawer open/close state
  const [opened, { open, close }] = useDisclosure(false);

  // Get current location to highlight active menu item
  const [location] = useLocation();

  // Get translation function
  const { t } = useTranslation();

  // Responsive breakpoints
  const { isMobile } = useBreakpoints();

  // Changelog modal state
  const [showChangelogModal, setShowChangelogModal] = useState(false);
  const [latestChangelog, setLatestChangelog] = useState<ChangelogEntry | null>(null);

  // Get changelog store functions
  const { hasSeenVersion, setLastSeenVersion } = useChangelogStore();

  // Check for new changelog on app load
  useEffect(() => {
    const latest = getLatestChangelog();
    if (latest) {
      const shouldShowChangelog = !hasSeenVersion(latest.version);
      if (shouldShowChangelog) {
        setLatestChangelog(latest);
        setShowChangelogModal(true);
      }
    }
  }, [hasSeenVersion]);

  // Handle changelog modal close
  const handleCloseChangelogModal = () => {
    if (latestChangelog) {
      setLastSeenVersion(latestChangelog.version);
    }
    setShowChangelogModal(false);
  };

  // Theme toggle functionality
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme('light');
  const isDark = computedColorScheme === 'dark';

  // Toggle theme function
  const toggleColorScheme = useCallback(() => {
    setColorScheme(isDark ? 'light' : 'dark');
  }, [isDark, setColorScheme]);

  // Reusable navigation link styles
  const navLinkStyles = {
    root: {
      borderRadius: '12px',
      padding: '12px 16px',
      marginBottom: '4px',
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      width: '100%',
      textAlign: 'left' as const,
      '&:hover': {
        backgroundColor: 'var(--mantine-color-blue-0)',
        transform: 'translateX(4px)',
      },
    },
    label: {
      fontWeight: 600,
      fontSize: '16px',
    },
    description: {
      fontSize: '13px',
      opacity: 0.7,
    },
  };

  return (
    <>
      <ColorSchemeScript />
      {/* Floating hamburger menu button and server region toggle using Affix */}
      <Affix position={{ top: 16, left: 16 }}>
        <Group gap="xs">
          <ActionIcon
            onClick={open}
            size="lg"
            variant="filled"
            radius="xl"
            style={{
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            }}
            aria-label="Open navigation menu"
          >
            <IconMenu2 size={20} />
          </ActionIcon>
        </Group>
      </Affix>

      {/* Floating navigation drawer */}
      <Drawer
        opened={opened}
        onClose={close}
        position="left"
        size="20rem"
        withCloseButton={false}
        overlayProps={{ backgroundOpacity: 0.5, blur: 4 }}
        styles={{
          body: {
            padding: 0,
          },
          content: {
            width: 'fit-content',
          },
        }}
      >
        <Box p="md">
          {/* Custom Header with close button */}
          <Group justify="space-between" align="center" mb="md">
            <Title order={3} c="blue">
              {t('navigation.title')}
            </Title>
            <CloseButton onClick={close} />
          </Group>

          {/* Theme, Server Region and Language switchers */}
          <Group justify="flex-end" mb="lg">
            {/* Show ServerRegionToggle in drawer on mobile */}
            {isMobile && <ServerRegionToggle />}
            <ActionIcon
              variant="subtle"
              radius="xl"
              size="lg"
              aria-label="Toggle color scheme"
              onClick={toggleColorScheme}
            >
              {isDark ? <IconSun stroke={1.5} /> : <IconMoon stroke={1.5} />}
            </ActionIcon>
            <LanguageSwitcher />
          </Group>

          <Divider mb="lg" />

          {/* Navigation Links */}
          <Stack gap="xs">
            {/* Home navigation link */}
            <Link href="/">
              <NavLink
                component={UnstyledButton}
                label={t('navigation.home')}
                description={t('navigation.homeDescription')}
                leftSection={<IconHome size={22} />}
                active={location === '/'}
                onClick={close}
                styles={navLinkStyles}
              />
            </Link>

            {/* Game Tips navigation link */}
            {/*<Link href="/tips">*/}
            {/*  <NavLink*/}
            {/*    component={UnstyledButton}*/}
            {/*    label={t('navigation.gameTips')}*/}
            {/*    description={t('navigation.gameTipsDescription')}*/}
            {/*    leftSection={<IconBulb size={22} />}*/}
            {/*    active={location === '/tips'}*/}
            {/*    onClick={close}*/}
            {/*    styles={navLinkStyles}*/}
            {/*  />*/}
            {/*</Link>*/}

            {/* Changelog navigation link */}
            <Link href="/changelog">
              <NavLink
                component={UnstyledButton}
                label={t('navigation.changelog')}
                description={t('navigation.changelogDescription')}
                leftSection={<IconHistory size={22} />}
                active={location === '/changelog'}
                onClick={close}
                styles={navLinkStyles}
              />
            </Link>

            {/* About navigation link */}
            <Link href="/about">
              <NavLink
                component={UnstyledButton}
                label={t('navigation.about')}
                description={t('navigation.aboutDescription')}
                leftSection={<IconInfoCircle size={22} />}
                active={location === '/about'}
                onClick={close}
                styles={navLinkStyles}
              />
            </Link>
          </Stack>
        </Box>
      </Drawer>

      {/* Main content area with routing - no layout constraints */}
      <Box>
        <Suspense fallback={<LoadingOverlay visible />}>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/about" component={AboutPage} />
            <Route path="/tips" component={GameTipsPage} />
            <Route path="/changelog" component={ChangelogPage} />
            {/* Default route - redirect to home */}
            <Route>
              <HomePage />
            </Route>
          </Switch>
        </Suspense>
        {/* <Footer /> */}
      </Box>

      {/* Changelog Modal */}
      {latestChangelog && (
        <ChangelogModal
          opened={showChangelogModal}
          onClose={handleCloseChangelogModal}
          changelog={latestChangelog}
        />
      )}
    </>
  );
}
