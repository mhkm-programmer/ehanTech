import Blog from './Blog';
import PageTitle from '../reusable/PageTitle';
import ParallaxSection from '../reusable/Parallax';

const BlogPage = () => {
    return (
        <div>
         <PageTitle title="Ehan Tech Construction and Trading Services | Blog" />
              <ParallaxSection
      
        imagePath="https://i.ibb.co/tq8h1Hm/personal-blog.jpg"
       
        title=""
        subTitle=""
      />
      <Blog/>
        </div>
    );
};

export default BlogPage;