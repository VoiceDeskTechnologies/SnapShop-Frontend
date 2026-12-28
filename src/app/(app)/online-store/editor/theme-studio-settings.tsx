'use client';

import { useState, type FormEvent } from 'react';
import type { ThemeLocaleStrings, ThemeStudio } from '@snapshop/theme-contract';
import { themeStringLabels } from '@/lib/theme-studio';
import { StorefrontMediaField } from '@/components/storefront/storefront-media-field';

type Resource = ThemeStudio['metafields'][number]['resource'];
type Choice = { value: string; label: string };
type StudioPanel = 'templates' | 'metafields' | 'translations' | 'blogs';
const control = 'mt-1 w-full rounded-md border border-gray-200 bg-white px-2.5 py-2 text-sm';
const button = 'rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-semibold hover:bg-[#fff1ec] disabled:opacity-40';
const box = 'space-y-2 rounded-lg border border-gray-200 bg-white p-3';
const handlePattern = '[a-z0-9]+(-[a-z0-9]+)*';

function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return new FormData(event.currentTarget);
}

export function ThemeStudioSettings({ panel, studio, resources, change, openTemplate }: {
  panel: StudioPanel; studio: ThemeStudio; resources: Record<Resource, Choice[]>;
  change: (studio: ThemeStudio) => void;
  openTemplate: (key: string, label: string) => void;
}) {
  const [resourceId, setResourceId] = useState('');
  const [locale, setLocale] = useState('en');
  const [templateType, setTemplateType] = useState<'product' | 'collection'>('product');
  const [error, setError] = useState('');
  const candidates = resources[templateType];
  const chosen = candidates.find(item => item.value === resourceId) ?? candidates[0];

  if (panel === 'templates') return <section className="space-y-3">
    <h2 className="text-sm font-semibold">Custom product and collection templates</h2>
    <form className={box} onSubmit={event => {
      const values = submit(event);
      const name = String(values.get('name')).trim();
      const id = String(values.get('id')).trim();
      if (!name || studio.templates.some(item => item.id === id)) { setError('Choose a unique template handle and enter a name.'); return; }
      setError('');
      change({ ...studio, templates: [...studio.templates, { id, type: templateType, name }] });
      event.currentTarget.reset();
    }}>
      <label className="block text-xs">Template type<select value={templateType} className={control} onChange={event => setTemplateType(event.target.value as typeof templateType)}><option value="product">Product</option><option value="collection">Collection</option></select></label>
      <label className="block text-xs">Template name<input required name="name" maxLength={70} className={control}/></label>
      <label className="block text-xs">Template handle<input required name="id" maxLength={48} pattern={handlePattern} placeholder="summer-edit" className={control}/></label>
      <button className={button} disabled={studio.templates.length >= 20}>Create template</button>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </form>
    {studio.templates.filter(item => item.type === templateType).map(item => <div className={box} key={item.id}>
      <h3 className="text-xs font-semibold">{item.name}</h3>
      <div className="flex flex-wrap gap-2">{(['before', 'after'] as const).map(position => <button key={position} type="button" className={button} onClick={() => openTemplate(`${templateType}:custom:${item.id}:${position}`, `${item.name} · ${position === 'before' ? 'Above content' : 'Below content'}`)}>{position === 'before' ? 'Edit above content' : 'Edit below content'}</button>)}</div>
    </div>)}
    {chosen && <div className={box}>
      <label className="block text-xs">Assign to {templateType}<select value={chosen.value} className={control} onChange={event => setResourceId(event.target.value)}>{candidates.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <label className="block text-xs">Template<select value={studio.assignments[templateType][chosen.value] ?? ''} className={control} onChange={event => {
        const values = { ...studio.assignments[templateType] };
        if (event.target.value) values[chosen.value] = event.target.value;
        else delete values[chosen.value];
        change({ ...studio, assignments: { ...studio.assignments, [templateType]: values } });
      }}><option value="">Default template</option>{studio.templates.filter(item => item.type === templateType).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    </div>}
  </section>;

  if (panel === 'translations') return <section className="space-y-3">
    <h2 className="text-sm font-semibold">Default theme content</h2>
    <label className="block text-xs">Locale<input value={locale} maxLength={5} placeholder="en or fr-CA" className={control} onChange={event => setLocale(event.target.value)}/></label>
    {/^[a-z]{2}(?:-[A-Z]{2})?$/.test(locale) && Object.entries(themeStringLabels).map(([label, fallback]) => {
      const key = label as keyof ThemeLocaleStrings;
      return <label key={key} className="block text-xs">{fallback}<input className={control} value={studio.translations[locale]?.[key] ?? ''} placeholder={fallback} maxLength={200} onChange={event => {
        const strings = { ...studio.translations[locale] };
        if (event.target.value.trim()) strings[key] = event.target.value;
        else delete strings[key];
        change({ ...studio, translations: { ...studio.translations, [locale]: strings } });
      }}/></label>;
    })}
  </section>;

  if (panel === 'blogs') return <section className="space-y-3">
    <h2 className="text-sm font-semibold">Blogs</h2>
    <form className={box} onSubmit={event => {
      const values = submit(event);
      const name = String(values.get('name')).trim();
      const handle = String(values.get('handle'));
      if (!name || studio.blogs.some(item => item.handle === handle)) { setError('Choose a unique blog handle and enter a name.'); return; }
      setError('');
      change({ ...studio, blogs: [...studio.blogs, { name, handle, posts: [] }] });
      event.currentTarget.reset();
    }}>
      <label className="block text-xs">Blog name<input required name="name" maxLength={70} className={control}/></label>
      <label className="block text-xs">Blog handle<input required name="handle" maxLength={48} pattern={handlePattern} placeholder="journal" className={control}/></label>
      <button className={button} disabled={studio.blogs.length >= 20}>Create blog</button>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </form>
    {studio.blogs.map(blog => <div key={blog.handle} className={box}>
      <h3 className="text-xs font-semibold">{blog.name}</h3>
      <p className="text-xs text-gray-600">Add published content pages as articles.</p>
      <ul className="space-y-1">{resources.page.map(page => <li key={page.value}><label className="flex gap-2 text-xs"><input type="checkbox" checked={blog.posts.includes(page.value)} disabled={blog.posts.length >= 100 && !blog.posts.includes(page.value)} onChange={event => change({
        ...studio, blogs: studio.blogs.map(item => item.handle === blog.handle ? { ...item, posts: event.target.checked ? [...item.posts, page.value] : item.posts.filter(post => post !== page.value) } : item),
      })}/>{page.label}</label></li>)}</ul>
      <button type="button" className={button} onClick={() => openTemplate(`blog:${blog.handle}`, blog.name)}>Edit blog template</button>
      <button type="button" className={button + ' ml-1'} onClick={() => openTemplate(`article:${blog.handle}`, blog.name + ' · Article')}>Edit article template</button>
    </div>)}
  </section>;

  return <section className="space-y-3">
    <h2 className="text-sm font-semibold">Public theme metafields</h2>
    <form className={box} onSubmit={event => {
      const values = submit(event);
      const key = String(values.get('key'));
      const name = String(values.get('name')).trim();
      const resource = values.get('resource') as Resource;
      const type = values.get('type') as ThemeStudio['metafields'][number]['type'];
      if (!name || studio.metafields.some(item => item.resource === resource && item.key === key)) { setError('Choose a unique namespace and key for this resource.'); return; }
      setError('');
      change({ ...studio, metafields: [...studio.metafields, { key, name, resource, type, values: {} }] });
      event.currentTarget.reset();
    }}>
      <label className="block text-xs">Name<input required maxLength={70} name="name" className={control}/></label>
      <label className="block text-xs">Namespace and key<input required maxLength={80} pattern="[a-z][a-z0-9_]*[.][a-z][a-z0-9_]*" name="key" placeholder="custom.care_instructions" className={control}/></label>
      <label className="block text-xs">Resource<select name="resource" className={control}>{(['store', 'product', 'collection', 'page'] as const).map(key => <option key={key} value={key}>{key}</option>)}</select></label>
      <label className="block text-xs">Value type<select name="type" className={control}>{(['text', 'number', 'boolean', 'image', 'color', 'url'] as const).map(type => <option key={type} value={type}>{type}</option>)}</select></label>
      <button className={button} disabled={studio.metafields.length >= 40}>Add metafield</button>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </form>
    {studio.metafields.map(field => <MetafieldValues key={field.resource + ':' + field.key} field={field} choices={resources[field.resource]} update={values => change({
      ...studio, metafields: studio.metafields.map(item => item === field ? { ...item, values } : item),
    })}/>)}
  </section>;
}

function MetafieldValues({ field, choices, update }: {
  field: ThemeStudio['metafields'][number]; choices: Choice[]; update: (values: typeof field.values) => void;
}) {
  const [context, setContext] = useState('');
  const resource = choices.find(choice => choice.value === context) ?? choices[0];
  if (!resource) return null;
  const value = field.values[resource.value];
  function change(next: string | number | boolean | undefined) {
    const values = { ...field.values };
    if (next === undefined || next === '') delete values[resource!.value];
    else values[resource!.value] = next;
    update(values);
  }
  return <details className={box}>
    <summary className="cursor-pointer text-xs font-semibold">{field.name} · {field.resource}</summary>
    {choices.length > 1 && <select aria-label={field.name + ' resource'} value={resource.value} className={control} onChange={event => setContext(event.target.value)}>{choices.map(choice => <option key={choice.value} value={choice.value}>{choice.label}</option>)}</select>}
    {field.type === 'image' ? <StorefrontMediaField label={field.name} value={String(value ?? '')} onChange={change}/>
      : field.type === 'boolean' ? <select aria-label={field.name} value={String(value ?? '')} className={control} onChange={event => change(event.target.value ? event.target.value === 'true' : undefined)}><option value="">Unset</option><option value="true">True</option><option value="false">False</option></select>
        : <input aria-label={field.name} className={control} maxLength={2000} value={String(value ?? (field.type === 'color' ? '#000000' : ''))} type={field.type === 'number' || field.type === 'color' || field.type === 'url' ? field.type : 'text'} onChange={event => change(field.type === 'number' ? (event.target.value ? event.target.valueAsNumber : undefined) : event.target.value)}/>}
    {value !== undefined && <button type="button" className={button} onClick={() => change(undefined)}>Clear value</button>}
  </details>;
}
