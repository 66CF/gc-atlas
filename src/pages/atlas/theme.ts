import base from 'constants/GlobalTheme';

// Keep UW Flow's light palette as the fallback for every shared component.
export default {
  ...base,
  white: `var(--atlas-panel, ${base.white})`,
  light1: `var(--atlas-page, ${base.light1})`,
  light2: `var(--atlas-input, ${base.light2})`,
  light3: `var(--atlas-line, ${base.light3})`,
  dark1: `var(--atlas-text, ${base.dark1})`,
  dark2: `var(--atlas-secondary, ${base.dark2})`,
  dark3: `var(--atlas-muted, ${base.dark3})`,
  primary: `var(--atlas-link, ${base.primary})`,
  courses: `var(--atlas-course, ${base.courses})`,
  professors: `var(--atlas-prof, ${base.professors})`,
};
