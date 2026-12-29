import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ChatStatus, Message } from "@/store/chat-store";

// How close to the bottom, in pixels, still counts as being there.
const NEAR_BOTTOM = 24;

/**
 * Keeps the newest text in view, but only for people who are already at the bottom. Anyone who
 * has scrolled up to read is left alone, and told when there's something new.
 */
export function useAutoScroll(messages: Message[], status: ChatStatus) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lastTop = useRef(0);
  // A ref as well as the state below, because text can arrive before React has re-rendered and
  // we'd drag someone back down just as they started scrolling up.
  const isFollowing = useRef(true);
  // The messages as they were when the user scrolled away, or null if they're at the bottom.
  const [leftAt, setLeftAt] = useState<Message[] | null>(null);

  const scrollToBottom = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    isFollowing.current = true;
    scroller.scrollTop = scroller.scrollHeight;
  }, []);

  // Runs after layout but before paint, so there's no flicker. Watching the scroller too covers
  // the text box growing and the keyboard opening on a phone.
  useEffect(() => {
    if (!scrollerRef.current || !contentRef.current) return;
    const observer = new ResizeObserver(() => {
      if (isFollowing.current) scrollToBottom();
    });
    observer.observe(scrollerRef.current);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  // If you've just asked something, you want to see the answer wherever you'd scrolled to.
  useLayoutEffect(() => {
    if (status === "waiting") scrollToBottom();
  }, [status, scrollToBottom]);

  function handleScroll() {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const { scrollTop, scrollHeight, clientHeight } = scroller;
    const distance = scrollHeight - clientHeight - scrollTop;
    const movedUp = scrollTop < lastTop.current;
    lastTop.current = scrollTop;

    // Any move up counts as leaving, however small. Otherwise a gentle scroll during a fast
    // answer would keep getting pulled back.
    if (movedUp) isFollowing.current = distance <= 1;
    else if (distance <= NEAR_BOTTOM) isFollowing.current = true;

    setLeftAt((current) => (isFollowing.current ? null : (current ?? messages)));
  }

  return {
    scrollerRef,
    contentRef,
    handleScroll,
    scrollToBottom,
    hasNewMessages: leftAt !== null && leftAt !== messages,
  };
}
