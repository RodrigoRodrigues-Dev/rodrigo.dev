import { defineType, defineField, defineArrayMember } from 'sanity';
import { cloudinaryUrl, validRouteName } from '../../shared/project-content';

const technology = defineType({
  name: 'technology', title: 'Tecnologia', type: 'object',
  fields: [
    defineField({ name: 'name', type: 'string', validation: r => r.required() }),
    defineField({ name: 'icon', type: 'string', validation: r => r.required().regex(/^[\w-]+:[\w-]+$/) })
  ]
});
const highlight = defineType({
  name: 'highlight', title: 'Destaque', type: 'object',
  fields: [
    defineField({ name: 'title', type: 'string', validation: r => r.required() }),
    defineField({ name: 'description', type: 'text', validation: r => r.required() })
  ]
});
const project = defineType({
  name: 'project', title: 'Projeto', type: 'document',
  fields: [
    defineField({ name: 'id', type: 'number', validation: r => r.required().integer().min(0) }),
    defineField({ name: 'title', type: 'string', validation: r => r.required() }),
    defineField({ name: 'routeName', type: 'string', description: 'Preserve a rota histórica, inclusive espaços e capitalização.', validation: r => r.required().custom(v => validRouteName(v) || 'Nome de rota inválido') }),
    defineField({ name: 'sortOrder', type: 'number', validation: r => r.required().integer().min(0) }),
    defineField({ name: 'year', type: 'number', validation: r => r.required().integer().min(1900).max(2100) }),
    defineField({ name: 'category', type: 'string', validation: r => r.required() }),
    defineField({ name: 'description', type: 'text', validation: r => r.required() }),
    defineField({ name: 'highlights', type: 'array', of: [defineArrayMember({type:'highlight'})], initialValue: [] }),
    ...(['imageUrl','imagePageUrl','logoUrl'] as const).map(name => defineField({
      name, type:'url', validation: r => r.required().custom(v => cloudinaryUrl(v) || 'URL HTTPS pública do Cloudinary obrigatória')
    })),
    defineField({ name:'imagePageWidth', type:'number', validation:r=>r.required().integer().positive() }),
    defineField({ name:'imagePageHeight', type:'number', validation:r=>r.required().integer().positive() }),
    ...(['vercelUrl','githubUrl'] as const).map(name => defineField({name, type:'url', validation: r => r.required().uri({scheme:['https']})})),
    defineField({ name:'link', type:'url', validation: r => r.uri({scheme:['https']}) }),
    defineField({ name:'technologies', type:'array', of:[defineArrayMember({type:'technology'})], validation:r => r.required().min(1) })
  ],
  preview: { select: {title:'title', subtitle:'category'} }
});
export const schemaTypes = [project, technology, highlight];
