import React, { useEffect, useRef } from 'react';
import { Search, X, Clock, ArrowUp, ArrowDown, CornerDownLeft, Trash2 } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGlobalSearch, type SearchCategory, fuzzyMatchIndices } from '@/hooks/useGlobalSearch';
import { icons } from 'lucide-react';
import { cn } from '@/lib/utils';

const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
  const IconComponent = icons[name as keyof typeof icons];
  return IconComponent ? <IconComponent className={className} /> : null;
};

export const CommandPalette: React.FC = () => {
  const {
    query,
    setQuery,
    isOpen,
    setIsOpen,
    groupedResults,
    flatResults,
    handleSelect,
    categoryLabels,
    activeCategory,
    setActiveCategory,
    activeIndex,
    handleKeyNavigation,
    recentSearches,
    clearRecentSearches,
    categories,
  } = useGlobalSearch();

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // ⌘K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen]);

  // Auto-focus input when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setActiveCategory('all');
    }
  }, [isOpen, setQuery, setActiveCategory]);

  // Scroll active item into view
  useEffect(() => {
    const activeEl = listRef.current?.querySelector('[data-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const hasQuery = query.trim().length > 0;
  const hasResults = Object.keys(groupedResults).length > 0;
  const showRecent = !hasQuery && recentSearches.length > 0;

  return (
    <>
      {/* Trigger button in header */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 w-full max-w-[200px] sm:max-w-md lg:max-w-lg h-8 sm:h-9 md:h-10 px-3 rounded-md border border-border bg-background/50 hover:bg-background text-muted-foreground text-xs sm:text-sm transition-colors"
      >
        <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span className="flex-1 text-left truncate">Search...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-muted border border-border rounded">
          ⌘K
        </kbd>
      </button>

      {/* Command Palette Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[640px] p-0 gap-0 overflow-hidden rounded-xl border border-border shadow-xl [&>button]:hidden">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <Search className="w-5 h-5 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyNavigation}
              placeholder="Search pages, customers, policies, claims..."
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 shrink-0"
                onClick={() => setQuery('')}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>

          {/* Category Filter Tabs */}
          {hasQuery && categories.length > 1 && (
            <div className="flex items-center gap-1.5 px-4 py-2 border-b border-border overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value)}
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap",
                    activeCategory === cat.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {cat.label}
                  <span className={cn(
                    "text-[10px] px-1 rounded-full",
                    activeCategory === cat.value ? "bg-primary-foreground/20" : "bg-background"
                  )}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Results List */}
          <div ref={listRef} className="max-h-[360px] overflow-y-auto">
            {/* Recent Searches */}
            {showRecent && (
              <div className="py-2">
                <div className="flex items-center justify-between px-4 py-1.5">
                  <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    Recent Searches
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-destructive"
                    onClick={clearRecentSearches}
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Clear
                  </Button>
                </div>
                {recentSearches.map((item, idx) => (
                  <ResultItem
                    key={item.id}
                    item={item}
                    isActive={activeIndex === idx}
                    onSelect={handleSelect}
                    index={idx}
                  />
                ))}
              </div>
            )}

            {/* No Query State */}
            {!hasQuery && !showRecent && (
              <div className="py-12 text-center">
                <Search className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">Start typing to search across the system</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Pages, customers, policies, claims & actions</p>
              </div>
            )}

            {/* Search Results */}
            {hasQuery && !hasResults && (
              <div className="py-12 text-center">
                <p className="text-sm text-muted-foreground">No results for "<span className="font-medium text-foreground">{query}</span>"</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Try a different search term or category</p>
              </div>
            )}

            {hasQuery && hasResults && (
              <div className="py-1">
                {(() => {
                  let globalIdx = 0;
                  return Object.entries(groupedResults).map(([category, items]) => (
                    <div key={category} className="py-1">
                      <div className="px-4 py-1.5">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          {categoryLabels[category]}
                        </span>
                      </div>
                      {items.map((item) => {
                        const idx = globalIdx++;
                        return (
                          <ResultItem
                            key={item.id}
                            item={item}
                            isActive={activeIndex === idx}
                            onSelect={handleSelect}
                            index={idx}
                            query={query}
                          />
                        );
                      })}
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>

          {/* Footer with keyboard hints */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-muted/30">
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-muted border border-border rounded text-[10px]"><ArrowUp className="w-2.5 h-2.5" /></kbd>
                <kbd className="px-1 py-0.5 bg-muted border border-border rounded text-[10px]"><ArrowDown className="w-2.5 h-2.5" /></kbd>
                Navigate
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-muted border border-border rounded text-[10px]"><CornerDownLeft className="w-2.5 h-2.5" /></kbd>
                Select
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-muted border border-border rounded text-[10px] font-mono">esc</kbd>
                Close
              </span>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

interface ResultItemProps {
  item: { id: string; title: string; description: string; icon: string; category: string };
  isActive: boolean;
  onSelect: (item: any) => void;
  index: number;
  query?: string;
}

const HighlightedText: React.FC<{ text: string; query: string; className?: string }> = ({ text, query, className }) => {
  if (!query.trim()) return <span className={className}>{text}</span>;
  const indices = new Set(fuzzyMatchIndices(query, text));
  if (indices.size === 0) return <span className={className}>{text}</span>;

  return (
    <span className={className}>
      {text.split('').map((char, i) =>
        indices.has(i) ? (
          <mark key={i} className="bg-primary/25 text-foreground rounded-sm px-px">{char}</mark>
        ) : (
          <span key={i}>{char}</span>
        )
      )}
    </span>
  );
};

const ResultItem: React.FC<ResultItemProps> = ({ item, isActive, onSelect, index, query = '' }) => (
  <button
    data-active={isActive}
    onClick={() => onSelect(item)}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
      isActive ? "bg-primary/10 text-foreground" : "hover:bg-muted/50 text-foreground"
    )}
  >
    <div className={cn(
      "flex items-center justify-center w-8 h-8 rounded-lg shrink-0",
      isActive ? "bg-primary/20" : "bg-muted"
    )}>
      <DynamicIcon name={item.icon} className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground")} />
    </div>
    <div className="flex-1 min-w-0">
      <HighlightedText text={item.title} query={query} className="text-sm font-medium truncate block" />
      <HighlightedText text={item.description} query={query} className="text-xs text-muted-foreground truncate block" />
    </div>
    {isActive && (
      <CornerDownLeft className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
    )}
  </button>
);
