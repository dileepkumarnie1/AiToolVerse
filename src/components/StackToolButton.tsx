import CollectionSaveButton from './CollectionSaveButton';
import { setStackTool, useCollections } from '../lib/userData';

/** U08: "Add to my stack" on a tool page: the tools the visitor uses, listed on the dashboard. */
export default function StackToolButton({ slug, name }: { slug: string; name: string }) {
  const { ready, collections } = useCollections();
  return (
    <CollectionSaveButton
      field="stack"
      state={collections.stack.includes(slug) ? 'saved' : 'new'}
      labels={{ new: 'I use this', changed: 'I use this', saved: 'In my stack' }}
      name={name}
      disabled={!ready}
      save={() => setStackTool(slug, true)}
      remove={() => setStackTool(slug, false)}
    />
  );
}
