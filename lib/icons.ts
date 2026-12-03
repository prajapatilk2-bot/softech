import {
  Activity, AlertCircle, Archive, ArrowRightLeft, Atom, Award, BarChart3, Battery, Bell, Binary, Blocks, Bluetooth,
  Bookmark, Bot, Box, Boxes, Braces, Briefcase, Brush, Bug, Building2, Calculator, Calendar, Camera, Car, ChartLine,
  ChartPie, CheckCircle2, ChefHat, Chrome, CircuitBoard, ClipboardCheck, Clock, Cloud, CloudCog, CloudUpload, Code2,
  Coffee, Cog, Coins, Command, Compass, Component, Container, Cpu, CreditCard, Crown, Database, DatabaseZap, Diamond,
  DollarSign, Download, Dumbbell, Eye, Factory, FileCode2, FileText, Filter, Fingerprint, Flame, Folder, GitBranch,
  GitMerge, Gauge, Gem, Gift, Globe, Globe2, GraduationCap, Grid3x3, HardDrive, Hash, Headphones, Heart, HeartPulse,
  Home, Image as ImageIcon, Inbox, Key, Laptop, Layers, Layout, LayoutDashboard, LifeBuoy, Lightbulb, LineChart, Link2,
  List, Lock, Mail, Map, MapPin, Megaphone, MessageCircle, MessageSquare, Microscope, Monitor, Moon, MousePointer,
  Network, Newspaper, Package, Palette, PenTool, Phone, PieChart, Plane, Plug, Puzzle, QrCode, Radar, Receipt, Rocket,
  Route, Router, Ruler, Save, ScanLine, Search, Send, Server, Settings, Share2, Shield, ShieldCheck, ShoppingBag,
  ShoppingCart, Smartphone, Sparkles, Star, Store, Sun, Table, Tablet, Tag, Target, Terminal, Timer, Trophy, Truck,
  TrendingUp, Users, Video, Wallet, Wand2, Webhook, Wifi, Workflow, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";

/** Curated, software-relevant subset of Lucide. Keeps the public bundle small while the admin picker stays searchable. */
export const ICON_MAP: Record<string, LucideIcon> = {
  Activity, AlertCircle, Archive, ArrowRightLeft, Atom, Award, BarChart3, Battery, Bell, Binary, Blocks, Bluetooth,
  Bookmark, Bot, Box, Boxes, Braces, Briefcase, Brush, Bug, Building2, Calculator, Calendar, Camera, Car, ChartLine,
  ChartPie, CheckCircle2, ChefHat, Chrome, CircuitBoard, ClipboardCheck, Clock, Cloud, CloudCog, CloudUpload, Code2,
  Coffee, Cog, Coins, Command, Compass, Component, Container, Cpu, CreditCard, Crown, Database, DatabaseZap, Diamond,
  DollarSign, Download, Dumbbell, Eye, Factory, FileCode2, FileText, Filter, Fingerprint, Flame, Folder, GitBranch,
  GitMerge, Gauge, Gem, Gift, Globe, Globe2, GraduationCap, Grid3x3, HardDrive, Hash, Headphones, Heart, HeartPulse,
  Home, Image: ImageIcon, Inbox, Key, Laptop, Layers, Layout, LayoutDashboard, LifeBuoy, Lightbulb, LineChart, Link2,
  List, Lock, Mail, Map, MapPin, Megaphone, MessageCircle, MessageSquare, Microscope, Monitor, Moon, MousePointer,
  Network, Newspaper, Package, Palette, PenTool, Phone, PieChart, Plane, Plug, Puzzle, QrCode, Radar, Receipt, Rocket,
  Route, Router, Ruler, Save, ScanLine, Search, Send, Server, Settings, Share2, Shield, ShieldCheck, ShoppingBag,
  ShoppingCart, Smartphone, Sparkles, Star, Store, Sun, Table, Tablet, Tag, Target, Terminal, Timer, Trophy, Truck,
  TrendingUp, Users, Video, Wallet, Wand2, Webhook, Wifi, Workflow, Wrench, Zap,
};

export const ICON_NAMES = Object.keys(ICON_MAP).sort();

export function getIcon(name?: string | null): LucideIcon {
  return (name && ICON_MAP[name]) || Sparkles;
}
