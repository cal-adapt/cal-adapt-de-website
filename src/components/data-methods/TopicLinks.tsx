import { TagGroup, TagLink } from "@/components/common/ui/Tag";
import type { DataMethodsTag } from "@/config/data-methods";
import { topicHref } from "@/lib/data-methods/search-params";

import { getTagColor } from "./tag-colors";

/** A page's topics, each linking to the data methods index filtered to that topic. */
export default function TopicLinks({ tags }: { tags: readonly DataMethodsTag[] }) {
  return (
    <TagGroup>
      {tags.map((tag) => (
        <TagLink key={tag} color={getTagColor(tag)} href={topicHref(tag)}>
          {tag} <span className="sr-only">data methods</span>
        </TagLink>
      ))}
    </TagGroup>
  );
}
