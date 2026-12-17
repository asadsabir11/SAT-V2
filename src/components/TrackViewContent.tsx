"use client";
import { useEffect } from "react";
import { trackViewContent } from "@/lib/analyticsClient";

export function TrackViewContent({ contentName, contentCategory }: { contentName: string; contentCategory: string }) {
  useEffect(() => {
    trackViewContent({ content_name: contentName, content_category: contentCategory });
  }, [contentName, contentCategory]);
  return null;
}
