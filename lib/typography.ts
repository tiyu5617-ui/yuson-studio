export const typographyRoles = [
  ['display', '展示标题', 'Display'], ['project', '项目标题', 'Project title'],
  ['section', '章节标题', 'Section title'], ['subtitle', '副标题', 'Subtitle'],
  ['body', '正文', 'Body'], ['small', '小号正文', 'Small body'],
  ['caption', '图片说明', 'Caption'], ['label', '标签', 'Label'],
  ['index', '章节索引', 'Index'], ['ui', '界面文字', 'UI text'],
] as const;

export type TypeLocale = 'zh' | 'en';
export type TypeRole = typeof typographyRoles[number][0];
export type TypeStyle = {
  size?: string;
  weight?: number;
  leading?: number;
  tracking?: string;
  paragraphGap?: string;
  color?: string;
};
type Translation = Partial<Record<TypeLocale, TypeStyle>>;
export type Typography = {
  roles?: Partial<Record<TypeRole, Translation>>;
  custom?: Record<string, { name: string; base: TypeRole; values: Translation }>;
};
export const typeFields = ['size', 'weight', 'leading', 'tracking', 'paragraphGap', 'color'] as const;
export const typeWeights = [100, 200, 300, 400, 500, 600, 700] as const;
export const spacing = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;

const base = {
  display: ['clamp(30px, 3.4vw, 52px)', 500, 1.22, 1.12, 16, '--type-ink'],
  project: ['clamp(24px, 2.6vw, 40px)', 500, 1.3, 1.2, 16, '--type-ink'],
  section: ['clamp(18px, 1.65vw, 25px)', 500, 1.45, 1.32, 12, '--type-ink'],
  subtitle: ['clamp(15px, 1.2vw, 18px)', 500, 1.5, 1.4, 12, '--type-ink'],
  body: ['clamp(14px, 1.12vw, 16px)', 400, 1.75, 1.6, 12, '--type-ink'],
  small: ['13px', 400, 1.65, 1.55, 8, '--type-muted'],
  caption: ['11px', 400, 1.55, 1.5, 8, '--type-muted'],
  label: ['12px', 500, 1.45, 1.4, 8, '--type-muted'],
  index: ['11px', 400, 1.5, 1.45, 8, '--type-muted'],
  ui: ['13px', 400, 1.45, 1.4, 8, '--type-ink'],
} as const satisfies Record<TypeRole, readonly [string, number, number, number, number, string]>;

export function defaultTypeStyle(role: TypeRole, locale: TypeLocale): Required<TypeStyle> {
  const [size, weight, zh, en, gap, color] = base[role];
  return { size, weight, leading: locale === 'zh' ? zh : en, tracking: 'normal', paragraphGap: `${gap}px`, color: `var(${color})` };
}

export function resolveTypeStyle(typography: Typography | undefined, id: string, locale: TypeLocale, role: TypeRole = 'body') {
  const custom = Object.hasOwn(typography?.custom ?? {}, id) ? typography?.custom?.[id] : undefined;
  const baseRole = typographyRoles.find(([key]) => key === id)?.[0] ?? custom?.base ?? role;
  return {
    ...defaultTypeStyle(baseRole, locale),
    ...typography?.roles?.[baseRole]?.[locale],
    ...custom?.values[locale],
  };
}

export function typographyVariables(typography: Typography | undefined, locale: TypeLocale) {
  const variables: Record<string, string | number> = {};
  for (const [role] of typographyRoles) {
    const values = resolveTypeStyle(typography, role, locale);
    for (const field of typeFields) {
      if (field !== 'color' || typography?.roles?.[role]?.[locale]?.color) {
        variables[`--type-${role}-${field}`] = values[field];
      }
    }
  }
  return variables;
}

export function selectedTypeFields(style: TypeStyle): TypeStyle {
  return Object.fromEntries(typeFields.flatMap(field => style[field] === undefined ? [] : [[field, style[field]]]));
}
