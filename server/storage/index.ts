import crypto from 'crypto';
import { getSupabase, runWithServiceRole } from '../database';
import { hashPassword } from '../lib/auth';

// Import all storage modules
import { UserStorage } from './UserStorage';
import { CategoryStorage } from './CategoryStorage';
import { CalculationStorage } from './CalculationStorage';
import { BlogStorage } from './BlogStorage';
import { SettingsStorage } from './SettingsStorage';
import { CommentStorage, FeedbackStorage, MediaStorage, TrafficStorage } from './TrafficStorage';
import { SearchStorage } from './SearchStorage';
import { RelatedArticlesStorage } from './RelatedArticlesStorage';
import { ActivityLogStorage } from './ActivityLogStorage';
import { logger } from '../lib/logger.js';

// Re-export types
export * from './types';

// Composed storage class that delegates to domain-specific modules
export class MySQLStorage {
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  // Domain storage instances
  private userStorage = new UserStorage();
  private categoryStorage = new CategoryStorage();
  private calculationStorage = new CalculationStorage();
  private blogStorage = new BlogStorage();
  private settingsStorage = new SettingsStorage();
  private commentStorage = new CommentStorage();
  private feedbackStorage = new FeedbackStorage();
  private mediaStorage = new MediaStorage();
  private trafficStorage = new TrafficStorage();
  private searchStorage = new SearchStorage();
  private relatedArticlesStorage = new RelatedArticlesStorage();
  private activityLogStorage = new ActivityLogStorage();

  constructor() {
    this.initPromise = this.initialize();
  }

  private async initialize() {
    if (this.initialized) return;
    try {
      await this.seedDefaultData();
      this.initialized = true;
    } catch (error) {
      logger.error('Storage initialization error:', error);
      throw error;
    }
  }

  private async seedDefaultData() {
    return runWithServiceRole(async () => {
      const sb = getSupabase();

      try {
        // Check if admin user exists
        const { data: users } = await sb
          .from('users')
          .select('id, salt, password_hash')
          .eq('username', 'admin')
          .single();

        if (!users) {
          // ✅ ADMIN_SEED_PASSWORD is REQUIRED for new admin creation
          const adminSeedPassword = process.env.ADMIN_SEED_PASSWORD;

          if (!adminSeedPassword) {
            throw new Error(
              '❌ ADMIN_SEED_PASSWORD environment variable is required!\n' +
                'This is the initial admin password for first-time setup.\n' +
                'Set it in .env file and restart the server.',
            );
          }

          if (adminSeedPassword.length < 8) {
            throw new Error('❌ ADMIN_SEED_PASSWORD must be at least 8 characters long!');
          }

          const { hash } = await hashPassword(adminSeedPassword);

          const adminId = crypto.randomUUID();
          await sb.from('users').insert({
            id: adminId,
            username: 'admin',
            password_hash: hash,
            role: 'admin',
            is_active: true,
            created_at: new Date().toISOString(),
          });

          logger.info('✅ Admin account created successfully!');
          logger.info(`Username: admin`);
          logger.info(`Password: (set via ADMIN_SEED_PASSWORD environment variable)`);
          logger.warn(
            '⚠️ For production: Store admin credentials securely and change password after first login!',
          );
        } else {
          if (!users.salt || !users.password_hash) {
            logger.warn(
              '⚠️ Admin user has plain text password. Consider running password migration.',
            );
            logger.warn('Run: npm run migrate:password');
          } else {
            logger.info('✅ Admin user already exists and is properly configured');
          }
        }

        // Check if site settings exist
        const { data: settings } = await sb.from('site_settings').select('id').limit(1).single();

        if (!settings) {
          await sb.from('site_settings').insert({
            id: crypto.randomUUID(),
            site_name: 'FinancialCalcPro',
            site_slogan: 'Güvenilir, Hızlı ve Şeffaf Finansal Hesaplamalar',
            contact_email: 'info@financialcalcpro.com',
            contact_phone: '+90 212 000 00 00',
            contact_address: 'İstanbul, Türkiye',
            about_text: 'Profesyonel finansal hesaplama platformu. İşlerinizi kolaylaştırıyoruz.',
            footer_text: `© ${new Date().getFullYear()} FinancialCalcPro. Tüm hakları saklıdır.`,
            meta_description:
              'Finansal hesaplamalarınızı hızlı, güvenilir ve şeffaf bir şekilde yapın.',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }

        // Seed cigarette cost calculator if it doesn't exist
        await this.seedCigaretteCostCalculator();
      } catch (error) {
        logger.error('Error seeding default data:', error);
      }
    });
  }

  private async seedCigaretteCostCalculator() {
    return runWithServiceRole(async () => {
      const sb = getSupabase();

      try {
        const { data: existingCalc } = await sb
          .from('calculations')
          .select('id')
          .eq('slug', 'sigara-maliyeti-hesaplama')
          .single();

        if (existingCalc) return;

        const { data: categories } = await sb
          .from('categories')
          .select('id')
          .eq('slug', 'finansal-hesaplamalar')
          .single();

        let categoryId = categories?.id;
        if (!categoryId) {
          const newCategoryId = crypto.randomUUID();
          await sb.from('categories').insert({
            id: newCategoryId,
            name: 'Finansal Hesaplamalar',
            slug: 'finansal-hesaplamalar',
            description: 'Günlük hayatta ihtiyaç duyabileceğiniz finansal hesaplamalar',
            icon: 'calculator',
            sort_order: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          categoryId = newCategoryId;
        }

        const customHtml =
          '<iframe src="/calculators/sigara-maliyeti.html" style="width: 100%; border: none; min-height: 500px;" title="Sigara Maliyeti Hesaplama"></iframe>';

        await sb.from('calculations').insert({
          id: crypto.randomUUID(),
          category_id: categoryId,
          title: 'Sigara Maliyeti Hesaplama',
          slug: 'sigara-maliyeti-hesaplama',
          description:
            'Sigara paketinin fiyatı ve içindeki sigara sayısını girerek sigara maliyetinizi hesaplayın.',
          calculation_type: 'custom_html',
          fields: null,
          explanation:
            'Bu hesaplayıcı, sigara paketi başına maliyeti ve her bir sigaranın fiyatını hesaplamanıza yardımcı olur.',
          featured: false,
          sort_order: 0,
          custom_html: customHtml,
          meta_title: 'Sigara Maliyeti Hesaplama | Sigara Maliyeti Hesaplayın',
          meta_description:
            'Sigara paketi fiyatı ve sigara sayısı ile sigara maliyetinizi hesaplayın.',
          keywords: 'sigara maliyeti hesaplama, sigara fiyatı hesapla',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        logger.info('Created Sigara Maliyeti Hesaplama calculator');
      } catch (error) {
        logger.error('Error seeding cigarette cost calculator:', error);
      }
    });
  }

  // ===== USER METHODS =====
  getUser = this.userStorage.getUser.bind(this.userStorage);
  getUserByUsername = this.userStorage.getUserByUsername.bind(this.userStorage);
  createUser = this.userStorage.createUser.bind(this.userStorage);
  updateUserPassword = this.userStorage.updateUserPassword.bind(this.userStorage);
  getAllUsers = this.userStorage.getAllUsers.bind(this.userStorage);
  getUserById = this.userStorage.getUserById.bind(this.userStorage);
  updateUser = this.userStorage.updateUser.bind(this.userStorage);
  deleteUser = this.userStorage.deleteUser.bind(this.userStorage);
  updateUserLastLogin = this.userStorage.updateUserLastLogin.bind(this.userStorage);

  // ===== CATEGORY METHODS =====
  getAllCategories = this.categoryStorage.getAllCategories.bind(this.categoryStorage);
  getCategoryById = this.categoryStorage.getCategoryById.bind(this.categoryStorage);
  getCategoryBySlug = this.categoryStorage.getCategoryBySlug.bind(this.categoryStorage);
  createCategory = this.categoryStorage.createCategory.bind(this.categoryStorage);
  updateCategory = this.categoryStorage.updateCategory.bind(this.categoryStorage);
  deleteCategory = this.categoryStorage.deleteCategory.bind(this.categoryStorage);

  // ===== CALCULATION METHODS =====
  getAllCalculations = this.calculationStorage.getAllCalculations.bind(this.calculationStorage);
  getCalculationById = this.calculationStorage.getCalculationById.bind(this.calculationStorage);
  getCalculationBySlug = this.calculationStorage.getCalculationBySlug.bind(this.calculationStorage);
  getCalculationsByCategory = this.calculationStorage.getCalculationsByCategory.bind(
    this.calculationStorage,
  );
  getRecentCalculations = this.calculationStorage.getRecentCalculations.bind(
    this.calculationStorage,
  );
  getCalculationsPaginated = this.calculationStorage.getCalculationsPaginated.bind(
    this.calculationStorage,
  );
  createCalculation = this.calculationStorage.createCalculation.bind(this.calculationStorage);
  updateCalculation = this.calculationStorage.updateCalculation.bind(this.calculationStorage);
  deleteCalculation = this.calculationStorage.deleteCalculation.bind(this.calculationStorage);
  incrementCalculationViewCount = this.calculationStorage.incrementViewCount.bind(
    this.calculationStorage,
  );

  // ===== BLOG METHODS =====
  getAllBlogPosts = this.blogStorage.getAllBlogPosts.bind(this.blogStorage);
  getBlogPostById = this.blogStorage.getBlogPostById.bind(this.blogStorage);
  getBlogPostBySlug = this.blogStorage.getBlogPostBySlug.bind(this.blogStorage);
  getRecentBlogPosts = this.blogStorage.getRecentBlogPosts.bind(this.blogStorage);
  getRelatedBlogPosts = this.blogStorage.getRelatedBlogPosts.bind(this.blogStorage);
  getBlogPostsPaginated = this.blogStorage.getBlogPostsPaginated.bind(this.blogStorage);
  createBlogPost = this.blogStorage.createBlogPost.bind(this.blogStorage);
  updateBlogPost = this.blogStorage.updateBlogPost.bind(this.blogStorage);
  deleteBlogPost = this.blogStorage.deleteBlogPost.bind(this.blogStorage);

  // ===== SETTINGS METHODS =====
  getSiteSettings = this.settingsStorage.getSiteSettings.bind(this.settingsStorage);
  updateSiteSettings = this.settingsStorage.updateSiteSettings.bind(this.settingsStorage);

  // ===== COMMENT METHODS =====
  getAllComments = this.commentStorage.getAllComments.bind(this.commentStorage);
  getCommentsByBlogPost = this.commentStorage.getCommentsByBlogPost.bind(this.commentStorage);
  getCommentsByCalculation = this.commentStorage.getCommentsByCalculation.bind(this.commentStorage);
  getCalculationRatingSummary = this.commentStorage.getCalculationRatingSummary.bind(
    this.commentStorage,
  );
  createComment = this.commentStorage.createComment.bind(this.commentStorage);
  approveComment = this.commentStorage.approveComment.bind(this.commentStorage);
  deleteComment = this.commentStorage.deleteComment.bind(this.commentStorage);

  // ===== FEEDBACK METHODS =====
  getAllFeedback = this.feedbackStorage.getAllFeedback.bind(this.feedbackStorage);
  createFeedback = this.feedbackStorage.createFeedback.bind(this.feedbackStorage);
  markFeedbackAsRead = this.feedbackStorage.markFeedbackAsRead.bind(this.feedbackStorage);
  deleteFeedback = this.feedbackStorage.deleteFeedback.bind(this.feedbackStorage);

  // ===== MEDIA METHODS =====
  getAllMedia = this.mediaStorage.getAllMedia.bind(this.mediaStorage);
  createMedia = this.mediaStorage.createMedia.bind(this.mediaStorage);
  deleteMedia = this.mediaStorage.deleteMedia.bind(this.mediaStorage);

  // ===== TRAFFIC METHODS =====
  getTrafficStats = this.trafficStorage.getTrafficStats.bind(this.trafficStorage);
  incrementTrafficStats = this.trafficStorage.incrementTrafficStats.bind(this.trafficStorage);

  // ===== SEARCH METHODS =====
  search = this.searchStorage.search.bind(this.searchStorage);

  // ===== RELATED ARTICLES METHODS =====
  getRelatedArticlesByCalculator = this.relatedArticlesStorage.getRelatedArticlesByCalculator.bind(
    this.relatedArticlesStorage,
  );
  getCalculatorsByBlogPost = this.relatedArticlesStorage.getCalculatorsByBlogPost.bind(
    this.relatedArticlesStorage,
  );
  addRelatedArticle = this.relatedArticlesStorage.addRelatedArticle.bind(
    this.relatedArticlesStorage,
  );
  updateRelatedArticleSortOrder = this.relatedArticlesStorage.updateSortOrder.bind(
    this.relatedArticlesStorage,
  );
  removeRelatedArticle = this.relatedArticlesStorage.removeRelatedArticle.bind(
    this.relatedArticlesStorage,
  );
  removeAllRelatedArticles = this.relatedArticlesStorage.removeAllRelatedArticles.bind(
    this.relatedArticlesStorage,
  );
  setRelatedArticles = this.relatedArticlesStorage.setRelatedArticles.bind(
    this.relatedArticlesStorage,
  );
  getBlogPostsByCategory = this.relatedArticlesStorage.getBlogPostsByCategory.bind(
    this.relatedArticlesStorage,
  );
  getBlogPostsByCategories = this.relatedArticlesStorage.getBlogPostsByCategories.bind(
    this.relatedArticlesStorage,
  );
  getAllPublishedBlogPosts = this.relatedArticlesStorage.getAllPublishedBlogPosts.bind(
    this.relatedArticlesStorage,
  );

  // ===== ACTIVITY LOG METHODS =====
  createActivityLog = this.activityLogStorage.createActivityLog.bind(this.activityLogStorage);
  getActivityLogs = this.activityLogStorage.getActivityLogs.bind(this.activityLogStorage);
  getActivityLogsByEntity = this.activityLogStorage.getActivityLogsByEntity.bind(
    this.activityLogStorage,
  );
  getRecentActivityLogs = this.activityLogStorage.getRecentActivityLogs.bind(
    this.activityLogStorage,
  );
  getActivityLogStats = this.activityLogStorage.getActivityLogStats.bind(this.activityLogStorage);
  deleteOldActivityLogs = this.activityLogStorage.deleteOldActivityLogs.bind(
    this.activityLogStorage,
  );
}

// Create and initialize storage
const storageInstance = new MySQLStorage();

// Export ready promise for routes to await
export const storageReady = storageInstance['initPromise'];

export const storage = storageInstance;
