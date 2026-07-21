import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Search,
  HelpCircle,
  Eye,
  Clock,
  User,
  TrendingUp,
  BookOpen,
  Archive,
  Filter,
  SlidersHorizontal,
  FileText,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  useBlogsQuery,
  useDeleteBlogMutation,
  DBBlog,
} from "@/api/hooks/blog.hooks";

export default function Blogs() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedTag, setSelectedTag] = useState("");
  const [page, setPage] = useState(1);
  const limit = 6;

  // Hooks Query
  const { data: blogsData, isLoading } = useBlogsQuery({
    page,
    limit,
    search: searchTerm || undefined,
    isActive: statusFilter === "all" ? undefined : statusFilter === "active",
    sort: sortBy,
    tag: selectedTag || undefined,
  });

  const blogsList = blogsData?.blogs || [];
  const pagination = blogsData?.pagination;

  // Stats for Dashboard Summary
  const { data: statsData } = useBlogsQuery({ limit: 100 });
  const totalBlogsCount = statsData?.pagination?.totalBlogs || 0;
  const publishedBlogsCount =
    statsData?.blogs?.filter((b) => b.isActive).length || 0;
  const draftBlogsCount = Math.max(0, totalBlogsCount - publishedBlogsCount);

  // Mutations
  const deleteBlogMutation = useDeleteBlogMutation();

  const processImageUrl = (url: string | null) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const isLocal = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.hostname.startsWith("192.168."));
    const baseUrl = isLocal ? "http://localhost:4000" : "https://protien-backend.vercel.app";
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    try {
      await deleteBlogMutation.mutateAsync(id);
      toast({
        title: "Blog Deleted",
        description: "Blog post has been successfully deleted.",
      });
    } catch (err: any) {
      toast({
        title: "Error Deleting Blog",
        description:
          err.response?.data?.message || err.message || "Something went wrong",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blog Management</h1>
          <p className="text-muted-foreground text-sm">
            Create, edit, and publish health and fitness articles.
          </p>
        </div>
        <Button onClick={() => navigate("/blogs/new")} className="shadow-sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Blog Post
        </Button>
      </div>

      {/* Header Dashboard Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <BookOpen className="w-20 h-20 text-primary" />
          </div>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Articles</p>
              <h3 className="text-2xl font-bold text-foreground">{totalBlogsCount}</h3>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl text-primary">
              <BookOpen className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border-emerald-500/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <TrendingUp className="w-20 h-20 text-emerald-500" />
          </div>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Published Posts</p>
              <h3 className="text-2xl font-bold text-foreground">{publishedBlogsCount}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/5 to-amber-500/10 border-amber-500/20 shadow-sm relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <Archive className="w-20 h-20 text-amber-500" />
          </div>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Drafts & Scheduled</p>
              <h3 className="text-2xl font-bold text-foreground">{draftBlogsCount}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
              <Archive className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-col gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4 justify-between lg:items-center">
          {/* Search */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search blogs..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="pl-9 bg-muted/20 focus-visible:ring-primary text-sm h-9"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-stretch sm:items-center justify-end">
            {/* Status Tabs */}
            <div className="flex rounded-lg border border-border p-1 bg-muted/40 self-start sm:self-auto">
              <button
                type="button"
                className={cn(
                  "px-3 py-1 text-xs font-semibold rounded-md transition-all duration-200",
                  statusFilter === "all"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => {
                  setStatusFilter("all");
                  setPage(1);
                }}
              >
                All
              </button>
              <button
                type="button"
                className={cn(
                  "px-3 py-1 text-xs font-semibold rounded-md transition-all duration-200",
                  statusFilter === "active"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => {
                  setStatusFilter("active");
                  setPage(1);
                }}
              >
                Published
              </button>
              <button
                type="button"
                className={cn(
                  "px-3 py-1 text-xs font-semibold rounded-md transition-all duration-200",
                  statusFilter === "inactive"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => {
                  setStatusFilter("inactive");
                  setPage(1);
                }}
              >
                Drafts
              </button>
            </div>

            {/* Sorting Select */}
            <div className="flex items-center gap-2 min-w-[160px]">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <Select
                value={sortBy}
                onValueChange={(val) => {
                  setSortBy(val);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full text-xs font-medium h-9 bg-muted/20">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="title_asc">Title (A-Z)</SelectItem>
                  <SelectItem value="title_desc">Title (Z-A)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Selected Tag Active filter bar */}
        {selectedTag && (
          <div className="flex items-center gap-2 pt-2 border-t border-border/60">
            <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
              <Filter className="w-3.5 h-3.5" /> Filtered by Tag:
            </span>
            <Badge variant="secondary" className="pl-2 pr-1 py-0.5 text-xs flex items-center gap-1 bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 transition-all">
              {selectedTag}
              <button
                onClick={() => {
                  setSelectedTag("");
                  setPage(1);
                }}
                className="hover:bg-primary/30 rounded-full p-0.5 text-primary"
              >
                <XCircle className="w-3 h-3" />
              </button>
            </Badge>
          </div>
        )}
      </div>

      {/* Main List Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden border border-border h-[380px] flex flex-col justify-between">
              <div className="w-full aspect-[16/10] bg-muted animate-pulse" />
              <CardContent className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="h-4 bg-muted animate-pulse rounded w-1/3" />
                  <div className="h-6 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                </div>
                <div className="space-y-2">
                  <div className="h-px bg-border" />
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-muted animate-pulse rounded w-1/4" />
                    <div className="h-4 bg-muted animate-pulse rounded w-1/4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : blogsList.length === 0 ? (
        <Card className="text-center py-16 border-dashed border-2 border-border max-w-lg mx-auto bg-card/50">
          <CardContent className="space-y-4 pt-6 flex flex-col items-center">
            <div className="p-4 bg-muted rounded-full">
              <HelpCircle className="w-10 h-10 text-muted-foreground/60" />
            </div>
            <h3 className="font-bold text-xl">No Blogs Found</h3>
            <p className="text-muted-foreground max-w-sm text-sm">
              {selectedTag || searchTerm
                ? "No articles match your current active filters. Try resetting search or tag."
                : "Write your first blog post to share educational nutrition and fitness insights."}
            </p>
            {(selectedTag || searchTerm) ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedTag("");
                  setSearchTerm("");
                  setPage(1);
                }}
              >
                Clear All Filters
              </Button>
            ) : (
              <Button onClick={() => navigate("/blogs/new")}>
                <Plus className="w-4 h-4 mr-2" />
                Add Blog Post
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogsList.map((blog) => (
            <motion.div
              layout
              key={blog.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <Card className="overflow-hidden border border-border h-full flex flex-col justify-between hover:shadow-lg transition-all duration-300 group bg-card">
                {/* Cover Image & Hover Actions */}
                <div className="relative w-full aspect-[16/10] bg-muted overflow-hidden flex-shrink-0 border-b border-border">
                  {blog.image ? (
                    <img
                      src={processImageUrl(blog.image)}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
                      <FileText className="w-12 h-12 text-primary/40 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                  )}

                  {/* Status Overlay Badge */}
                  <div className="absolute top-3 left-3 z-10">
                    {blog.isActive ? (
                      <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white border-none shadow-sm flex items-center gap-1 text-[10px] px-2 py-0.5 font-semibold">
                        <CheckCircle className="w-3 h-3" /> Published
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-500 hover:bg-amber-600 text-white border-none shadow-sm flex items-center gap-1 text-[10px] px-2 py-0.5 font-semibold">
                        <Archive className="w-3 h-3" /> Draft
                      </Badge>
                    )}
                  </div>

                  {/* Actions Dropdown Overlay */}
                  <div className="absolute top-3 right-3 z-10">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm border border-border shadow-sm hover:bg-background/100"
                        >
                          <MoreHorizontal className="w-4 h-4 text-foreground" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => navigate(`/blogs/${blog.id}/edit`)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Post
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDeleteBlog(blog.id)}
                          className="text-destructive focus:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Post
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {/* Card Content details */}
                <CardContent className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    {/* Tags */}
                    {blog.tags && blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {blog.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="text-[9px] px-2 py-0 h-4 bg-primary/5 hover:bg-primary/10 text-primary border border-primary/10 cursor-pointer transition-colors"
                            onClick={() => {
                              setSelectedTag(tag);
                              setPage(1);
                            }}
                          >
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Title */}
                    <h3 className="font-bold text-base leading-snug line-clamp-2 text-foreground group-hover:text-primary transition-colors">
                      {blog.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-muted-foreground text-xs line-clamp-3">
                      {blog.excerpt || "No summary excerpt provided."}
                    </p>
                  </div>

                  {/* Metadata bottom row */}
                  <div>
                    <div className="w-full h-px bg-border/60 my-4" />
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1 font-medium truncate max-w-[90px]" title={blog.author}>
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                        {blog.author}
                      </span>
                      {blog.readTime && (
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                          {blog.readTime}m read
                        </span>
                      )}
                      <span className="flex items-center gap-1 font-medium">
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                        {blog.viewsCount || 0} views
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setPage((p) => Math.min(pagination.totalPages, p + 1))
            }
            disabled={page === pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
