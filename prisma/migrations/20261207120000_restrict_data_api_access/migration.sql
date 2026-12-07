REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT ON TABLE
  "Project",
  "Technology",
  "ProjectTechnology",
  "ProjectImage",
  "BlogPost",
  "BlogCategory",
  "BlogTag",
  "BlogPostTag",
  "SocialLink"
TO authenticated;

ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_projects_read
  ON "Project"
  FOR SELECT
  TO authenticated
  USING (status = 'PUBLISHED');

ALTER TABLE "ProjectTechnology" ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_project_technologies_read
  ON "ProjectTechnology"
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM "Project"
      WHERE "Project".id = "ProjectTechnology"."projectId"
        AND "Project".status = 'PUBLISHED'
    )
  );

ALTER TABLE "ProjectImage" ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_project_images_read
  ON "ProjectImage"
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM "Project"
      WHERE "Project".id = "ProjectImage"."projectId"
        AND "Project".status = 'PUBLISHED'
    )
  );

ALTER TABLE "BlogPost" ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_articles_read
  ON "BlogPost"
  FOR SELECT
  TO authenticated
  USING (status = 'PUBLISHED');

ALTER TABLE "BlogPostTag" ENABLE ROW LEVEL SECURITY;
CREATE POLICY published_article_tags_read
  ON "BlogPostTag"
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM "BlogPost"
      WHERE "BlogPost".id = "BlogPostTag"."postId"
        AND "BlogPost".status = 'PUBLISHED'
    )
  );
