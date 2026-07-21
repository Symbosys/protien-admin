import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Upload,
  Search,
  CheckCircle,
  XCircle,
  HelpCircle,
  Eye,
  Clock,
  User,
  Tag,
  TrendingUp,
  BookOpen,
  Archive,
  Sparkles,
  Filter,
  SlidersHorizontal,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  useBlogsQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  DBBlog,
} from "@/api/hooks/blog.hooks";

const BLOG_PRESETS = [
  {
    name: "Gym Workout",
    url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600",
  },
  {
    name: "Healthy Diet",
    url: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600",
  },
  {
    name: "Supplements",
    url: "https://images.unsplash.com/photo-1579722820308-d74e571900a9?w=600",
  },
  {
    name: "Running",
    url: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600",
  },
];

export default function Blogs() {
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
  const createBlogMutation = useCreateBlogMutation();
  const updateBlogMutation = useUpdateBlogMutation();
  const deleteBlogMutation = useDeleteBlogMutation();

  // Dialog & Form States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [blogTitle, setBlogTitle] = useState("");
  const [blogSlug, setBlogSlug] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogAuthor, setBlogAuthor] = useState("Admin");
  const [blogReadTime, setBlogReadTime] = useState("");
  const [blogTags, setBlogTags] = useState("");
  const [blogImage, setBlogImage] = useState("");
  const [blogFile, setBlogFile] = useState<File | null>(null);
  const [blogImageMode, setBlogImageMode] = useState<
    "url" | "upload" | "preset"
  >("preset");
  const [blogActive, setBlogActive] = useState(true);

  // Edit states
  const [editBlog, setEditBlog] = useState<DBBlog | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editExcerpt, setEditExcerpt] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [editReadTime, setEditReadTime] = useState("");
  const [editTags, setEditTags] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editImageMode, setEditImageMode] = useState<
    "url" | "upload" | "preset"
  >("preset");
  const [editActive, setEditActive] = useState(true);

  const processImageUrl = (url: string | null) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const isLocal = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.hostname.startsWith("192.168."));
    const baseUrl = isLocal ? "http://localhost:4000" : "https://protien-backend.vercel.app";
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  // Form Handlers
  const handleCreateBlog = async () => {
    if (!blogTitle.trim()) {
      toast({
        title: "Validation Error",
        description: "Blog Title is required",
        variant: "destructive",
      });
      return;
    }
    if (!blogContent.trim()) {
      toast({
        title: "Validation Error",
        description: "Blog Content is required",
        variant: "destructive",
      });
      return;
    }

    try {
      const parsedTags = blogTags
        ? blogTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
      const parsedReadTime = blogReadTime
        ? parseInt(blogReadTime, 10)
        : undefined;

      if (blogImageMode === "upload" && blogFile) {
        const formData = new FormData();
        formData.append("title", blogTitle.trim());
        formData.append("content", blogContent.trim());
        if (blogSlug.trim()) formData.append("slug", blogSlug.trim());
        if (blogExcerpt.trim()) formData.append("excerpt", blogExcerpt.trim());
        formData.append("author", blogAuthor.trim());
        if (parsedReadTime) formData.append("readTime", String(parsedReadTime));
        formData.append("isActive", String(blogActive));
        formData.append("image", blogFile);
        parsedTags.forEach((tag) => formData.append("tags[]", tag));

        await createBlogMutation.mutateAsync(formData);
      } else {
        await createBlogMutation.mutateAsync({
          title: blogTitle.trim(),
          content: blogContent.trim(),
          slug: blogSlug.trim() || undefined,
          excerpt: blogExcerpt.trim() || undefined,
          author: blogAuthor.trim() || "Admin",
          readTime: parsedReadTime,
          image:
            blogImageMode === "preset"
              ? blogImage
              : blogImage.trim() || undefined,
          isActive: blogActive,
          tags: parsedTags,
        });
      }

      toast({
        title: "Blog Created",
        description: "Blog post has been successfully created.",
      });

      // Reset
      setBlogTitle("");
      setBlogSlug("");
      setBlogContent("");
      setBlogExcerpt("");
      setBlogAuthor("Admin");
      setBlogReadTime("");
      setBlogTags("");
      setBlogImage("");
      setBlogFile(null);
      setBlogImageMode("preset");
      setBlogActive(true);
      setIsAddOpen(false);
    } catch (err: any) {
      toast({
        title: "Error Creating Blog",
        description:
          err.response?.data?.message || err.message || "Something went wrong",
        variant: "destructive",
      });
    }
  };

  const startEdit = (blog: DBBlog) => {
    setEditBlog(blog);
    setEditTitle(blog.title);
    setEditSlug(blog.slug || "");
    setEditContent(blog.content);
    setEditExcerpt(blog.excerpt || "");
    setEditAuthor(blog.author);
    setEditReadTime(blog.readTime ? String(blog.readTime) : "");
    setEditTags(blog.tags ? blog.tags.join(", ") : "");
    setEditImage(blog.image || "");
    setEditFile(null);
    setEditImageMode(
      blog.image && blog.image.startsWith("https://images.unsplash.com")
        ? "preset"
        : "url",
    );
    setEditActive(blog.isActive);
  };

  const handleUpdateBlog = async () => {
    if (!editBlog) return;
    if (!editTitle.trim()) {
      toast({
        title: "Validation Error",
        description: "Blog Title is required",
        variant: "destructive",
      });
      return;
    }
    if (!editContent.trim()) {
      toast({
        title: "Validation Error",
        description: "Blog Content is required",
        variant: "destructive",
      });
      return;
    }

    try {
      const parsedTags = editTags
        ? editTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
      const parsedReadTime = editReadTime
        ? parseInt(editReadTime, 10)
        : undefined;

      if (editImageMode === "upload" && editFile) {
        const formData = new FormData();
        formData.append("title", editTitle.trim());
        if (editSlug.trim()) formData.append("slug", editSlug.trim());
        formData.append("content", editContent.trim());
        formData.append("excerpt", editExcerpt.trim());
        formData.append("author", editAuthor.trim());
        if (parsedReadTime) formData.append("readTime", String(parsedReadTime));
        formData.append("isActive", String(editActive));
        formData.append("image", editFile);
        parsedTags.forEach((tag) => formData.append("tags[]", tag));

        await updateBlogMutation.mutateAsync({
          id: editBlog.id,
          data: formData,
        });
      } else {
        await updateBlogMutation.mutateAsync({
          id: editBlog.id,
          data: {
            title: editTitle.trim(),
            slug: editSlug.trim() || null,
            content: editContent.trim(),
            excerpt: editExcerpt.trim() || null,
            author: editAuthor.trim(),
            readTime: parsedReadTime || null,
            image:
              editImageMode === "preset" ? editImage : editImage.trim() || null,
            isActive: editActive,
            tags: parsedTags,
          },
        });
      }

      toast({
        title: "Blog Updated",
        description: "Blog post has been successfully updated.",
      });

      setEditBlog(null);
    } catch (err: any) {
      toast({
        title: "Error Updating Blog",
        description:
          err.response?.data?.message || err.message || "Something went wrong",
        variant: "destructive",
      });
    }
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
        <Button onClick={() => setIsAddOpen(true)} className="shadow-sm">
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
              <Button onClick={() => setIsAddOpen(true)}>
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
                        <DropdownMenuItem onClick={() => startEdit(blog)}>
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

      {/* Add Blog Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Create Blog Post
            </DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="general" className="w-full mt-4">
            <TabsList className="grid w-full grid-cols-3 bg-muted/60 p-1">
              <TabsTrigger value="general" className="text-xs">1. Core Content</TabsTrigger>
              <TabsTrigger value="metadata" className="text-xs">2. Details & SEO</TabsTrigger>
              <TabsTrigger value="image" className="text-xs">3. Cover Media</TabsTrigger>
            </TabsList>

            {/* Tab 1: Core Content */}
            <TabsContent value="general" className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <Label htmlFor="blog-title" className="font-semibold text-sm">Blog Title *</Label>
                <Input
                  id="blog-title"
                  value={blogTitle}
                  onChange={(e) => setBlogTitle(e.target.value)}
                  placeholder="Enter title (e.g. Benefits of Creatine Monohydrate)"
                  className="focus-visible:ring-primary h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="blog-slug" className="font-semibold text-sm">Slug (Optional)</Label>
                <Input
                  id="blog-slug"
                  value={blogSlug}
                  onChange={(e) => setBlogSlug(e.target.value)}
                  placeholder="benefits-of-creatine"
                  className="focus-visible:ring-primary h-10"
                />
                <p className="text-[10px] text-muted-foreground">
                  URL-friendly identifier. Auto-generated from title if left blank.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="blog-content" className="font-semibold text-sm">Article Content *</Label>
                <Tabs defaultValue="edit" className="w-full border border-border rounded-lg p-1 bg-muted/20">
                  <TabsList className="w-full justify-start gap-1 bg-transparent p-1 h-9 border-b border-border/40">
                    <TabsTrigger value="edit" className="text-xs h-7">Write</TabsTrigger>
                    <TabsTrigger value="preview" className="text-xs h-7">Live Preview</TabsTrigger>
                  </TabsList>
                  <TabsContent value="edit" className="pt-2">
                    <Textarea
                      id="blog-content"
                      value={blogContent}
                      onChange={(e) => setBlogContent(e.target.value)}
                      placeholder="Write the full blog post in markdown or rich text..."
                      className="min-h-[220px] focus-visible:ring-primary border-none bg-transparent"
                    />
                  </TabsContent>
                  <TabsContent value="preview" className="p-3 bg-background border border-border rounded-md min-h-[220px] overflow-y-auto max-h-[300px]">
                    {blogContent.trim() ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <h1 className="text-xl font-bold mb-3">{blogTitle || "Untitled Draft"}</h1>
                        <div className="text-xs text-muted-foreground mb-4 flex gap-3">
                          <span>By {blogAuthor || "Admin"}</span>
                          {blogReadTime && <span>• {blogReadTime} min read</span>}
                        </div>
                        <div className="text-foreground text-sm whitespace-pre-wrap leading-relaxed">
                          {blogContent}
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-xs italic text-center pt-16">
                        Write content in the editor to see a preview here...
                      </p>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            {/* Tab 2: Details & SEO */}
            <TabsContent value="metadata" className="space-y-4 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="blog-author" className="font-semibold text-sm">Author</Label>
                  <Input
                    id="blog-author"
                    value={blogAuthor}
                    onChange={(e) => setBlogAuthor(e.target.value)}
                    placeholder="Admin"
                    className="focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="blog-read-time" className="font-semibold text-sm">Read Time (minutes)</Label>
                  <Input
                    id="blog-read-time"
                    type="number"
                    value={blogReadTime}
                    onChange={(e) => setBlogReadTime(e.target.value)}
                    placeholder="5"
                    className="focus-visible:ring-primary"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="blog-tags" className="font-semibold text-sm">Tags (Comma-separated)</Label>
                <Input
                  id="blog-tags"
                  value={blogTags}
                  onChange={(e) => setBlogTags(e.target.value)}
                  placeholder="fitness, health, whey"
                  className="focus-visible:ring-primary"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="blog-excerpt" className="font-semibold text-sm">Excerpt / Summary (Optional)</Label>
                <Textarea
                  id="blog-excerpt"
                  value={blogExcerpt}
                  onChange={(e) => setBlogExcerpt(e.target.value)}
                  placeholder="Brief summary of the blog post (shows on card views)..."
                  className="focus-visible:ring-primary min-h-[80px]"
                  rows={3}
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="space-y-0.5">
                  <Label className="font-semibold text-sm">Publish Status</Label>
                  <p className="text-xs text-muted-foreground">
                    Publish immediately (Active) or save as draft (Inactive)
                  </p>
                </div>
                <Switch checked={blogActive} onCheckedChange={setBlogActive} />
              </div>
            </TabsContent>

            {/* Tab 3: Cover Media */}
            <TabsContent value="image" className="space-y-4 pt-4">
              <div className="space-y-3">
                <Label className="font-semibold text-sm">Cover Image Source</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={blogImageMode === "preset" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBlogImageMode("preset")}
                    className="text-xs"
                  >
                    Presets
                  </Button>
                  <Button
                    type="button"
                    variant={blogImageMode === "url" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBlogImageMode("url")}
                    className="text-xs"
                  >
                    Image URL
                  </Button>
                  <Button
                    type="button"
                    variant={blogImageMode === "upload" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBlogImageMode("upload")}
                    className="text-xs"
                  >
                    Upload File
                  </Button>
                </div>

                {blogImageMode === "preset" && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {BLOG_PRESETS.map((preset, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setBlogImage(preset.url)}
                        className={cn(
                          "aspect-square rounded border-2 border-border overflow-hidden relative transition-all duration-200",
                          blogImage === preset.url
                            ? "border-primary scale-95 ring-2 ring-primary/20"
                            : "hover:border-primary/50",
                        )}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {blogImageMode === "url" && (
                  <Input
                    value={blogImage}
                    onChange={(e) => setBlogImage(e.target.value)}
                    placeholder="https://example.com/blog-cover.jpg"
                    className="mt-1 focus-visible:ring-primary"
                  />
                )}

                {blogImageMode === "upload" && (
                  <div className="border border-dashed border-border hover:border-primary/40 transition-colors rounded-lg p-6 text-center">
                    <input
                      type="file"
                      id="blog-image-file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) setBlogFile(e.target.files[0]);
                      }}
                    />
                    <Label
                      htmlFor="blog-image-file"
                      className="cursor-pointer block"
                    >
                      <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                      <span className="font-semibold text-primary">
                        Click to upload
                      </span>{" "}
                      or drag and drop
                      <span className="block text-xs text-muted-foreground mt-1">
                        PNG, JPG up to 5MB
                      </span>
                    </Label>
                    {blogFile && (
                      <p className="mt-2 text-xs text-primary font-medium">
                        Selected: {blogFile.name}
                      </p>
                    )}
                  </div>
                )}

                {/* Cover Preview */}
                {(blogImage || blogFile) && (
                  <div className="pt-4 border-t border-border/40">
                    <Label className="text-xs text-muted-foreground block mb-2">Image Preview</Label>
                    <div className="relative w-full aspect-[21/9] bg-muted rounded-lg overflow-hidden border border-border">
                      <img
                        src={blogFile ? URL.createObjectURL(blogFile) : blogImage}
                        alt="Blog Cover Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-6 border-t border-border mt-6">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="button" onClick={handleCreateBlog}>
                  Create Article
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Edit Blog Dialog */}
      <Dialog
        open={!!editBlog}
        onOpenChange={(open) => !open && setEditBlog(null)}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Edit Blog Post
            </DialogTitle>
          </DialogHeader>
          {editBlog && (
            <Tabs defaultValue="general" className="w-full mt-4">
              <TabsList className="grid w-full grid-cols-3 bg-muted/60 p-1">
                <TabsTrigger value="general" className="text-xs">1. Core Content</TabsTrigger>
                <TabsTrigger value="metadata" className="text-xs">2. Details & SEO</TabsTrigger>
                <TabsTrigger value="image" className="text-xs">3. Cover Media</TabsTrigger>
              </TabsList>

              {/* Tab 1: Core Content */}
              <TabsContent value="general" className="space-y-4 pt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-title" className="font-semibold text-sm">Blog Title *</Label>
                  <Input
                    id="edit-title"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Enter title"
                    className="focus-visible:ring-primary h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-slug" className="font-semibold text-sm">Slug (Optional)</Label>
                  <Input
                    id="edit-slug"
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                    placeholder="slug-value"
                    className="focus-visible:ring-primary h-10"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    URL-friendly identifier. Auto-generated from title if left blank.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-content" className="font-semibold text-sm">Article Content *</Label>
                  <Tabs defaultValue="edit" className="w-full border border-border rounded-lg p-1 bg-muted/20">
                    <TabsList className="w-full justify-start gap-1 bg-transparent p-1 h-9 border-b border-border/40">
                      <TabsTrigger value="edit" className="text-xs h-7">Write</TabsTrigger>
                      <TabsTrigger value="preview" className="text-xs h-7">Live Preview</TabsTrigger>
                    </TabsList>
                    <TabsContent value="edit" className="pt-2">
                      <Textarea
                        id="edit-content"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Article body content..."
                        className="min-h-[220px] focus-visible:ring-primary border-none bg-transparent"
                      />
                    </TabsContent>
                    <TabsContent value="preview" className="p-3 bg-background border border-border rounded-md min-h-[220px] overflow-y-auto max-h-[300px]">
                      {editContent.trim() ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <h1 className="text-xl font-bold mb-3">{editTitle || "Untitled Draft"}</h1>
                          <div className="text-xs text-muted-foreground mb-4 flex gap-3">
                            <span>By {editAuthor || "Admin"}</span>
                            {editReadTime && <span>• {editReadTime} min read</span>}
                          </div>
                          <div className="text-foreground text-sm whitespace-pre-wrap leading-relaxed">
                            {editContent}
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-xs italic text-center pt-16">
                          Write content in the editor to see a preview here...
                        </p>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              </TabsContent>

              {/* Tab 2: Details & SEO */}
              <TabsContent value="metadata" className="space-y-4 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-author" className="font-semibold text-sm">Author</Label>
                    <Input
                      id="edit-author"
                      value={editAuthor}
                      onChange={(e) => setEditAuthor(e.target.value)}
                      placeholder="Admin"
                      className="focus-visible:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-read-time" className="font-semibold text-sm">Read Time (minutes)</Label>
                    <Input
                      id="edit-read-time"
                      type="number"
                      value={editReadTime}
                      onChange={(e) => setEditReadTime(e.target.value)}
                      placeholder="5"
                      className="focus-visible:ring-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-tags" className="font-semibold text-sm">Tags (Comma-separated)</Label>
                  <Input
                    id="edit-tags"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    placeholder="fitness, health"
                    className="focus-visible:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-excerpt" className="font-semibold text-sm">Excerpt / Summary (Optional)</Label>
                  <Textarea
                    id="edit-excerpt"
                    value={editExcerpt}
                    onChange={(e) => setEditExcerpt(e.target.value)}
                    placeholder="Brief summary..."
                    className="focus-visible:ring-primary min-h-[80px]"
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="space-y-0.5">
                    <Label className="font-semibold text-sm">Publish Status</Label>
                    <p className="text-xs text-muted-foreground">
                      Publish immediately (Active) or save as draft (Inactive)
                    </p>
                  </div>
                  <Switch checked={editActive} onCheckedChange={setEditActive} />
                </div>
              </TabsContent>

              {/* Tab 3: Cover Media */}
              <TabsContent value="image" className="space-y-4 pt-4">
                <div className="space-y-3">
                  <Label className="font-semibold text-sm">Cover Image Source</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={editImageMode === "preset" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setEditImageMode("preset")}
                      className="text-xs"
                    >
                      Presets
                    </Button>
                    <Button
                      type="button"
                      variant={editImageMode === "url" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setEditImageMode("url")}
                      className="text-xs"
                    >
                      Image URL
                    </Button>
                    <Button
                      type="button"
                      variant={editImageMode === "upload" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setEditImageMode("upload")}
                      className="text-xs"
                    >
                      Upload File
                    </Button>
                  </div>

                  {editImageMode === "preset" && (
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {BLOG_PRESETS.map((preset, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setEditImage(preset.url)}
                          className={cn(
                            "aspect-square rounded border-2 border-border overflow-hidden relative transition-all duration-200",
                            editImage === preset.url
                              ? "border-primary scale-95 ring-2 ring-primary/20"
                              : "hover:border-primary/50",
                          )}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {editImageMode === "url" && (
                    <Input
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                      placeholder="https://example.com/blog-cover.jpg"
                      className="mt-1 focus-visible:ring-primary"
                    />
                  )}

                  {editImageMode === "upload" && (
                    <div className="border border-dashed border-border hover:border-primary/40 transition-colors rounded-lg p-6 text-center">
                      <input
                        type="file"
                        id="edit-blog-image-file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) setEditFile(e.target.files[0]);
                        }}
                      />
                      <Label
                        htmlFor="edit-blog-image-file"
                        className="cursor-pointer block"
                      >
                        <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                        <span className="font-semibold text-primary">
                          Click to upload
                        </span>{" "}
                        or drag and drop
                        <span className="block text-xs text-muted-foreground mt-1">
                          PNG, JPG up to 5MB
                        </span>
                      </Label>
                      {editFile && (
                        <p className="mt-2 text-xs text-primary font-medium">
                          Selected: {editFile.name}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Cover Preview */}
                  {(editImage || editFile) && (
                    <div className="pt-4 border-t border-border/40">
                      <Label className="text-xs text-muted-foreground block mb-2">Image Preview</Label>
                      <div className="relative w-full aspect-[21/9] bg-muted rounded-lg overflow-hidden border border-border">
                        <img
                          src={editFile ? URL.createObjectURL(editFile) : processImageUrl(editImage)}
                          alt="Blog Cover Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-6 border-t border-border mt-6">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setEditBlog(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="button" onClick={handleUpdateBlog}>
                    Save Changes
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
