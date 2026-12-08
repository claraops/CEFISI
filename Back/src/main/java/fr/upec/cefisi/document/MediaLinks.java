package fr.upec.cefisi.document;

import fr.upec.cefisi.team.TeamMemberRepository;
import fr.upec.cefisi.training.TrainingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** A team photo or a training brochure points to a media as "media:{id}"; only public media can be linked. */
@Component
public class MediaLinks {

	private final MediaRepository media;
	private final TeamMemberRepository team;
	private final TrainingRepository trainings;

	public MediaLinks(MediaRepository media, TeamMemberRepository team, TrainingRepository trainings) {
		this.media = media;
		this.team = team;
		this.trainings = trainings;
	}

	public void requirePublic(String ref) {
		if (ref == null || !ref.startsWith("media:")) {
			return;
		}
		Integer id = Integer.valueOf(ref.substring("media:".length()));
		if (!media.findById(id).map(Media::isPublicAccess).orElse(false)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The linked media does not exist or is not public");
		}
	}

	public boolean isUsed(Integer mediaId) {
		String ref = "media:" + mediaId;
		return team.existsByPhoto(ref) || trainings.existsByBrochure(ref);
	}
}
