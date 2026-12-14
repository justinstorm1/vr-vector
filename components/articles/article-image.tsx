import Image from "next/image"

import { cx } from "@/lib/cx"
import { isConvexFile } from "@/lib/images"

/**
 * A header image that fills its (relatively positioned) parent. Uploads go
 * through next/image; images from other sites (imported links) use a plain
 * <img>, since their hosts can't be allow-listed ahead of time.
 */
export function ArticleImage({
  src,
  alt = "",
  sizes,
  priority,
  className,
}: {
  src: string
  alt?: string
  sizes: string
  priority?: boolean
  className?: string
}) {
  const classes = cx("object-cover", className)
  if (isConvexFile(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={classes}
      />
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      className={cx("absolute inset-0 h-full w-full", classes)}
    />
  )
}
