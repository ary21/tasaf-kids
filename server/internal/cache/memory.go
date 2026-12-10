package cache

import (
	"sync"
	"time"
)

type entry struct {
	value     string
	expiresAt time.Time
}

// MemoryCache provides a zero-dependency thread-safe TTL cache ideal for small VPS deployments.
type MemoryCache struct {
	mu      sync.RWMutex
	items   map[string]entry
	deleted map[string]bool
}

func NewMemoryCache() *MemoryCache {
	return &MemoryCache{
		items:   make(map[string]entry),
		deleted: make(map[string]bool),
	}
}

func (c *MemoryCache) Get(key string) (string, bool) {
	c.mu.RLock()
	item, ok := c.items[key]
	c.mu.RUnlock()
	if !ok {
		return "", false
	}
	if time.Now().After(item.expiresAt) {
		c.Del(key)
		return "", false
	}
	return item.value, true
}

func (c *MemoryCache) Set(key, value string, ttl time.Duration) {
	c.mu.Lock()
	c.items[key] = entry{
		value:     value,
		expiresAt: time.Now().Add(ttl),
	}
	delete(c.deleted, key)
	c.mu.Unlock()
}

func (c *MemoryCache) Del(key string) {
	c.mu.Lock()
	delete(c.items, key)
	c.deleted[key] = true
	c.mu.Unlock()
}

func (c *MemoryCache) WasDeleted(key string) bool {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.deleted[key]
}
