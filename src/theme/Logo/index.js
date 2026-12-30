import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useThemeConfig, ThemedComponent} from '@docusaurus/theme-common';

// The theme's Logo, with one change: each image also carries a `srcset` of
// bitmaps, one per screen density, and the browser picks the one that fits.
//
// Why bitmaps for a vector logo: with GPU rasterization on, Chrome draws
// vector paths with 4-sample anti-aliasing. On a standard-density screen the
// SVG's edges had only three grey levels and looked jagged, in every vector
// form tested (image, inline SVG, background, clip path). Text and bitmaps
// are not affected. The SVG stays as `src`, for a browser without `srcset`.
//
// The bitmaps come from `node scripts/bake-logo.mjs`: run it again whenever
// static/img/logo-swan.svg or logo-swan-dark.svg changes. They are not set
// in the stylesheet (`content: image-set()`), because the build then inlines
// all ten into the main CSS file.
const DENSITIES = [1, 1.25, 1.5, 2, 3];

function useBitmaps(theme) {
  const folder = useBaseUrl('/img/logo/');
  return DENSITIES.map(
    (density) => `${folder}logo-swan-${theme}-${density}x.png ${density}x`,
  ).join(', ');
}

function LogoThemedImage({logo, alt, imageClassName}) {
  const sources = {
    light: useBaseUrl(logo.src),
    dark: useBaseUrl(logo.srcDark || logo.src),
  };
  const bitmaps = {
    light: useBitmaps('light'),
    dark: useBitmaps('dark'),
  };
  const themedImage = (
    <ThemedComponent className={logo.className}>
      {({theme, className}) => (
        <img
          src={sources[theme]}
          srcSet={bitmaps[theme]}
          alt={alt}
          className={className}
          height={logo.height}
          width={logo.width}
          style={logo.style}
        />
      )}
    </ThemedComponent>
  );
  return imageClassName ? (
    <div className={imageClassName}>{themedImage}</div>
  ) : (
    themedImage
  );
}

export default function Logo(props) {
  const {
    siteConfig: {title},
  } = useDocusaurusContext();
  const {
    navbar: {title: navbarTitle, logo},
  } = useThemeConfig();
  const {imageClassName, titleClassName, ...propsRest} = props;
  const logoLink = useBaseUrl(logo?.href || '/');
  // With a visible title, the fallback alt text is empty: the logo is then
  // decorative.
  const fallbackAlt = navbarTitle ? '' : title;
  const alt = logo?.alt ?? fallbackAlt;
  return (
    <Link
      to={logoLink}
      {...propsRest}
      {...(logo?.target && {target: logo.target})}>
      {logo && (
        <LogoThemedImage
          logo={logo}
          alt={alt}
          imageClassName={imageClassName}
        />
      )}
      {navbarTitle != null && <b className={titleClassName}>{navbarTitle}</b>}
    </Link>
  );
}
