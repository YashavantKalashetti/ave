// Match curated photos by filename so rearranging a gallery cannot relabel a room.
export const galleryNotes = {
    '6a91aa526aa86b9e8beaa092': {
        pair: ["g1ebjvuxbzeum8cnnjgp.jpg","fhriqcdblbltnkcigbhy.jpg"],
        rooms: {
            Exterior: ["g1ebjvuxbzeum8cnnjgp.jpg","kixsnb7ofizunxb29w2c.jpg","fhriqcdblbltnkcigbhy.jpg","eofipvys4xyonjfompwo.jpg"],
            Kitchen: ["t8gfa1gttgc5s7rybtfm.jpg","ateeyszdnwln8ivucgtn.jpg","c7dlf3xfkjm2jdvfwex9.jpg"],
            Bedroom: ["hqm7anguqx9vv4af0662.jpg","gpjqmiwtpayg1zrmitrm.jpg","jfeanw63moivz7fbre6b.jpg"],
            Bathroom: ["ehje5wyognsshfyuf9q2.jpg","rzvtiolvlpd7pjktm9x3.jpg","njydefo2hxzyrogd1kpi.jpg","xymhaplskfbui2ehgf9r.jpg","c0smu0tgy0qkd6jyjbbm.jpg"],
        },
    },
    '6a901e4432f53faaabe9729f': {
        pair: ["uhb5rabofuuhdhikkn6g.jpg","ginw9r9plbv9s4wrbugl.jpg"],
        rooms: {
            Exterior: ["spobxxc16nqmhxhy41vg.jpg","uhb5rabofuuhdhikkn6g.jpg","ginw9r9plbv9s4wrbugl.jpg"],
            Kitchen: ["obeh9xi0fi5lwqx0xymv.jpg","feghvdkbrmpj3lfdtgso.jpg"],
            Bedroom: ["sitscfilwotjvguhlttr.jpg","we5hslflnxwrt2xfnbkk.jpg"],
        },
    },
    '6a901b9032f53faaabe9728a': {
        pair: ["veidemsrsndzdkgldun1.jpg","hqconkpap0gikatwlubd.jpg"],
        rooms: {
            Exterior: ["veidemsrsndzdkgldun1.jpg"],
            Office: ["hqconkpap0gikatwlubd.jpg","rsww4wniwtrwg8mepere.jpg","sxpca9scuap9nme40l8m.jpg","bjtcdrxe1rdltm1buukq.jpg","jtuhcpwdnpqivctbgtzx.jpg","h3iip3ozdpah9gm7hc5w.jpg","whlrcqkjpiig1de2ymsp.jpg","cdvxzkc9coemuhq6ale1.jpg"],
        },
    },
    '6a6f094675a1a764f9b277bc': {
        pair: ["qezdvvz8mrjzle9xqylm.jpg","qgmr24nhzqxlrrsvhqlb.jpg"],
        rooms: {
            Exterior: ["jwxo9ufo0o9epjxlmuau.jpg","qgmr24nhzqxlrrsvhqlb.jpg","qezdvvz8mrjzle9xqylm.jpg","ibj1vwyjzpepfhbjzhd4.jpg"],
            Kitchen: ["dgus4njhklbhh48glt63.jpg"],
            Bedroom: ["gom7diykczhqscgke57p.jpg","ur1cwsp3robyjxoa2uef.jpg","rlgrtg9pievoudzzn3hx.jpg","i8hcpiuegokr1ncdhgv1.jpg","wj872mre990i1h0sy3u2.jpg","gdezsexjcgg75fuge4zc.jpg","pajdudmqd8vsdjksyzvv.jpg","liuzu9o4zw2h9fuefxiv.jpg"],
        },
    },
    '6a6dfe9be96fef22cf7e6a62': {
        pair: ["ag2lqcoi06yojhnigwpe.jpg","wllmudef9r4iinynktqs.jpg"],
        rooms: {
            Exterior: ["omcb1galcnwkkflhzzlz.jpg"],
            Kitchen: ["ve2fv558yevwtsfv0uoh.jpg","opg8lwaqbsjo15s0yjmg.jpg"],
            Staircase: ["wllmudef9r4iinynktqs.jpg","zeivh9ionwvpj358vkq7.jpg","ag2lqcoi06yojhnigwpe.jpg","zlltg0q68xm1xygdp7pb.jpg","ns4kpckxatioqwhnv3ff.jpg"],
        },
    },
};

export const filename = url => url?.split('?')[0].split('/').pop();

export function imageUrl(src, width) {
    const url = src?.replace('http://res.cloudinary.com/', 'https://res.cloudinary.com/');
    if (!width || !/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/v\d+\//.test(url)) return url;
    return url.replace('/upload/', '/upload/c_limit,w_' + width + ',f_auto,q_auto/');
}

export function responsiveImage(src, sizes, onFailure) {
    const original = imageUrl(src);
    if (imageUrl(src, 800) === original) return { src: original, onError: onFailure };
    return {
        src: imageUrl(src, 800), sizes,
        srcSet: [360,640,960,1440].map(w => imageUrl(src, w) + ' ' + w + 'w').join(', '),
        onError: e => {
            const img = e.currentTarget;
            if (!img.hasAttribute('srcset')) return onFailure?.();
            img.removeAttribute('srcset');
            img.src = original;
        },
    };
}
